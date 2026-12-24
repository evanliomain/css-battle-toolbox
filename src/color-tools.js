import "./color-tools.css";
import { TARGET } from "./utils/battle-columns";
import { htmlToElement } from "./utils/html-to-element";
import { mount } from "./utils/mount";
import { showSnackbar } from "./utils/snackbar";

mount("color-tools", {
  selectors: {
    container: `${TARGET} .item__content > div`,
    // Without this the mount could succeed before the palette rendered and
    // build an empty swatch list, with no retry to fix it.
    colors: { all: ".colors-list__color" },
  },
  init({ container, colors }, onCleanup) {
    const tool = htmlToElement(template(getAllColors(colors)));
    container.insertAdjacentElement("beforeend", tool);
    onCleanup(() => tool.remove());

    addListener(tool);
  },
});

function template(colors) {
  return `
  <div id="color-mixer-tool" style="display: grid; gap: 0.5rem; grid-template-columns: 1fr 1fr;">
    <div class="input-container">
      <label for="color-input-background">Background color</label>
      <input id="color-input-background" type="text" class="js-color-input-minify" placeholder="#FFFFFF" />
      <div class="bullet-buttons">
        <button
          type="button"
          aria-label="Reset background"
          data-transition="true"
          data-hint="Reset background"
          class="bullet-color-button hint--top-right bullet-reset-button js-trigger-color"
          onclick="document.getElementById('color-input-background').value = ''"
          style="--color: var(--clr-bg);"
        >
        </button>
      ${colors
        .map(
          (color) => `
        <button
          type="button"
          aria-label="Copy color ${color} as background"
          data-hint="Copy color ${color} as background"
          class="bullet-color-button hint--top-right js-trigger-color"
          style="--color: ${color};"
          onclick="document.getElementById('color-input-background').value = '${color}'"
        >
        </button>
        `,
        )
        .join("")}
      </div>
    </div>
    <div class="input-container">
      <label for="color-input-target">Target color</label>
      <input id="color-input-target" type="text" class="js-color-input-minify" />
      <div class="bullet-buttons">
      ${colors
        .map(
          (color) => `
        <button
          type="button"

          aria-label="Copy color ${color} as foreground"
          data-hint="Copy color ${color} as foreground"
          class="bullet-color-button hint--top-left js-trigger-color"
          style="--color: ${color};"
          onclick="document.getElementById('color-input-target').value = '${color}'"
        >
        </button>
        `,
        )
        .join("")}
      </div>
    </div>
    <div
      id="color-result"
      style="
        grid-column-start: span 2;
        display: flex; flex-direction: row;
        flex-wrap: wrap;
        gap: 8px;
      "
    ></div>
  </div>`;
}

// Scoped to the injected panel, so the listeners go away when it is removed.
function addListener(tool) {
  tool
    .querySelectorAll(".js-color-input-minify")
    .forEach((input) => input.addEventListener("input", computeColor));
  tool
    .querySelectorAll(".js-trigger-color")
    .forEach((button) => button.addEventListener("click", computeColor));
}

function getAllColors(colors) {
  return Array.from(colors, (node) => node.innerText);
}

function computeColor() {
  const background =
    document.getElementById("color-input-background").value || "#ffffff";
  const target = document.getElementById("color-input-target").value;
  const result = document.getElementById("color-result");
  result.replaceChildren();

  if ("" === target || background === target) {
    return;
  }
  const colors = findColors(background, target);
  if (0 === colors.length) {
    return;
  }
  const minError = colors[0][1];
  colors
    .filter(([color, err, mix]) => err <= 1 + minError)
    .filter((_, index) => index < 10)
    .forEach(([color, err, mix]) => {
      const button = htmlToElement(`
        <button
          type="button"
          class="colors-list__color js-target-color"
          style="width: fit-content; --color: ${mix};"
          data-color="${color}"
          title="Click to copy color ${color}, with error from ${target} is ${err}"
        >
          <span>${color}</span>
          <span>(${err.toFixed(0)})</span>
        </button>`);
      button.addEventListener("click", () => copyColor(color.toUpperCase()));
      result.insertAdjacentElement("beforeend", button);
    });
}

// Same message as the site shows for the target colors.
function copyColor(color) {
  navigator.clipboard.writeText(color);
  showSnackbar(`Color ${color} copied to clipboard`);
}

/**
 * Reads the red, green and blue of a hex color, long or short, alpha or not.
 * Splitting `#f00` in pairs used to give `[255, 0]`, with no blue at all.
 */
function parseHex(color) {
  let hex = color.trim().replace(/^#/, "");
  if (hex.length <= 4) {
    hex = hex.replace(/./g, "$&$&");
  }
  return (hex.match(/../g) ?? []).slice(0, 3).map((n) => parseInt(n, 16));
}

function findColors(background, target) {
  const colors = [];
  const bg = parseHex(background);
  const fg = parseHex(target);
  const threshold = 10;

  for (let r = 0; r < 256; r += 17) {
    for (let g = 0; g < 256; g += 17) {
      for (let b = 0; b < 256; b += 17) {
        for (let a = 0; a < 256; a += 17) {
          const mix = mixColors(bg, [r, g, b], a / 255);
          const rdiff = fg[0] - mix[0];
          const gdiff = fg[1] - mix[1];
          const bdiff = fg[2] - mix[2];
          const err = Math.abs(rdiff) + Math.abs(gdiff) + Math.abs(bdiff);

          if (err < threshold) {
            // The preview shows the exact mix: as short hex it was rounded
            // to steps of 17, off from what the color really gives.
            colors.push([toHex([r, g, b, a]), err, `rgb(${mix.join(" ")})`]);
          }
        }
      }
    }
  }

  colors.sort((a, b) => a[1] - b[1]);
  return colors;
}

function mixColors(bg, fg, alpha) {
  var r = Math.floor(bg[0] * (1 - alpha) + fg[0] * alpha);
  var g = Math.floor(bg[1] * (1 - alpha) + fg[1] * alpha);
  var b = Math.floor(bg[2] * (1 - alpha) + fg[2] * alpha);
  return [r, g, b];
}

function toHex([r, g, b, a]) {
  const hex = (number) =>
    Math.round(number / 17)
      .toString(16)
      .padStart(1, "0");

  let color = `#${hex(r)}${hex(g)}${hex(b)}`;
  const alpha = hex(a);
  if ("f" !== alpha) {
    color += alpha;
  }
  return color;
}
