import { htmlToElement } from "./html-to-element";
import { showSnackbar } from "./snackbar";

// Local, not sync: a logo is over the 8 kB sync takes per item.
const STORAGE_KEY = "shortsChannel";

/** cssbattle's yellow. */
const DEFAULTS = { name: "", link: "", logo: "", color: "#ffdf00" };

/** Twice the size it shows at in a 1080 x 1920 video. */
const LOGO_SIZE = 168;

/**
 * Signs the stage with the channel: its logo, its name, a link and its color,
 * set in a panel beside the stage.
 *
 * @returns {() => void} Removes everything.
 */
export function addChannel(stage, actions) {
  const badge = htmlToElement(badgeTemplate());
  const button = htmlToElement(
    `<button type="button" id="cbt-shorts-channel" class="button" aria-expanded="false" aria-controls="cbt-shorts-channel-panel">Channel</button>`,
  );
  const panel = htmlToElement(panelTemplate());
  const field = (name) => panel.querySelector(`[name="${name}"]`);
  const logo = badge.querySelector("img");
  const removeLogo = panel.querySelector("button");
  stage.append(badge);
  actions.append(button, panel);

  let channel = DEFAULTS;

  function render() {
    // Set as text: these are typed by the user.
    for (const name of ["name", "link"]) {
      badge.querySelector(`.cbt-shorts__channel-${name}`).textContent =
        channel[name];
    }
    logo.hidden = "" === channel.logo;
    logo.src = channel.logo;
    removeLogo.hidden = logo.hidden;
    stage.style.setProperty("--cbt-accent", channel.color);
  }
  function update(change) {
    channel = { ...channel, ...change };
    render();
  }
  function save() {
    chrome.storage.local.set({ [STORAGE_KEY]: channel });
  }

  async function onLogo({ target }) {
    const [file] = target.files;
    if (undefined === file) {
      return;
    }
    try {
      update({ logo: await toLogo(file) });
      save();
    } catch {
      showSnackbar("Chrome cannot read this image");
    }
    // So that the same file can be picked again once removed.
    target.value = "";
  }

  for (const name of ["name", "link", "color"]) {
    field(name).addEventListener("input", ({ target }) =>
      update({ [name]: target.value }),
    );
    field(name).addEventListener("change", save);
  }
  field("logo").addEventListener("change", onLogo);
  removeLogo.addEventListener("click", () => {
    update({ logo: "" });
    save();
  });
  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", !panel.hidden);
  });

  render();
  chrome.storage.local.get(STORAGE_KEY).then((stored) => {
    update(stored[STORAGE_KEY]);
    for (const name of ["name", "link", "color"]) {
      field(name).value = channel[name];
    }
  });

  return () => {
    badge.remove();
    button.remove();
    panel.remove();
  };
}

/** The middle square of the image, small enough to be stored. */
async function toLogo(file) {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = LOGO_SIZE;
  canvas.height = LOGO_SIZE;
  canvas
    .getContext("2d")
    .drawImage(
      image,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      LOGO_SIZE,
      LOGO_SIZE,
    );
  return canvas.toDataURL("image/webp", 0.9);
}

function badgeTemplate() {
  return `<div class="cbt-shorts__channel">
    <div class="cbt-shorts__channel-texts">
      <div class="cbt-shorts__channel-name"></div>
      <div class="cbt-shorts__channel-link"></div>
    </div>
    <img alt="" hidden>
  </div>`;
}

function panelTemplate() {
  return `<div id="cbt-shorts-channel-panel" hidden>
    <label>Name <input type="text" name="name" placeholder="@channel"></label>
    <label>Link <input type="text" name="link" placeholder="website.com"></label>
    <label>Color <input type="color" name="color" value="${DEFAULTS.color}"></label>
    <label>Logo <input type="file" name="logo" accept="image/*"></label>
    <button type="button" class="button button--mini" hidden>Remove logo</button>
  </div>`;
}
