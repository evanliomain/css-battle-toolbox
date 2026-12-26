/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addChannel } from "./shorts-channel";

const $ = (selector) => document.querySelector(selector);
const field = (name) => $(`[name="${name}"]`);
const text = (name) => $(`.cbt-shorts__channel-${name}`).textContent;
const logo = () => $(".cbt-shorts__channel img");
const removeLogo = () => $("#cbt-shorts-channel-panel button");
const accent = () => $("#stage").style.getPropertyValue("--cbt-accent");
const flush = () => new Promise((resolve) => setTimeout(resolve));

let stored;
let drawImage;
let remove;

async function add() {
  remove = addChannel($("#stage"), $("#actions"));
  await flush();
}

function type(name, value) {
  field(name).value = value;
  field(name).dispatchEvent(new Event("input"));
}

async function pick(...files) {
  Object.defineProperty(field("logo"), "files", {
    value: files,
    configurable: true,
  });
  field("logo").dispatchEvent(new Event("change"));
  await flush();
}

describe("shorts-channel", () => {
  beforeEach(() => {
    document.body.innerHTML = `<div id="stage"></div><div id="actions"></div>`;
    stored = {};
    vi.stubGlobal("chrome", {
      storage: {
        local: {
          get: async (key) => ({ [key]: stored[key] }),
          set: vi.fn((items) => Object.assign(stored, items)),
        },
      },
    });
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 300, height: 200 })),
    );
    drawImage = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage,
    });
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/webp;base64,AAAA",
    );
  });

  afterEach(() => {
    remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("signs nothing by default, in cssbattle's yellow", async () => {
    await add();

    expect(text("name")).toBe("");
    expect(text("link")).toBe("");
    expect(logo().hidden).toBe(true);
    expect(removeLogo().hidden).toBe(true);
    expect(accent()).toBe("#ffdf00");
    expect(chrome.storage.local.set).not.toHaveBeenCalled();
  });

  it("opens and closes its panel", async () => {
    await add();
    const button = $("#cbt-shorts-channel");
    const panel = $("#cbt-shorts-channel-panel");
    expect(panel.hidden).toBe(true);

    button.click();
    expect(panel.hidden).toBe(false);
    expect(button.getAttribute("aria-expanded")).toBe("true");

    button.click();
    expect(panel.hidden).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("follows the typing, and saves once done", async () => {
    await add();
    type("name", "<b>@me</b>");
    type("link", "me.dev");
    type("color", "#ff0000");

    expect(text("name")).toBe("<b>@me</b>");
    expect(text("link")).toBe("me.dev");
    expect(accent()).toBe("#ff0000");
    expect(chrome.storage.local.set).not.toHaveBeenCalled();

    field("color").dispatchEvent(new Event("change"));
    expect(stored.shortsChannel).toEqual({
      name: "<b>@me</b>",
      link: "me.dev",
      logo: "",
      color: "#ff0000",
    });
  });

  it("comes back as it was left", async () => {
    stored.shortsChannel = {
      name: "@me",
      link: "me.dev",
      logo: "data:image/webp;base64,BBBB",
      color: "#00ff00",
    };
    await add();

    expect(text("name")).toBe("@me");
    expect(field("name").value).toBe("@me");
    expect(field("link").value).toBe("me.dev");
    expect(field("color").value).toBe("#00ff00");
    expect(logo().src).toBe("data:image/webp;base64,BBBB");
    expect(accent()).toBe("#00ff00");
  });

  it("keeps the middle square of the logo, then removes it", async () => {
    await add();
    await pick(new File(["x"], "logo.png"));

    expect(drawImage.mock.calls[0].slice(1)).toEqual([
      50, 0, 200, 200, 0, 0, 168, 168,
    ]);
    expect(logo().hidden).toBe(false);
    expect(logo().src).toBe("data:image/webp;base64,AAAA");
    expect(stored.shortsChannel.logo).toBe("data:image/webp;base64,AAAA");

    removeLogo().click();
    expect(logo().hidden).toBe(true);
    expect(stored.shortsChannel.logo).toBe("");
  });

  it("keeps the logo when the picker is cancelled", async () => {
    await add();
    await pick(new File(["x"], "logo.png"));
    await pick();

    expect(logo().hidden).toBe(false);
  });

  it("says when the file is not an image", async () => {
    createImageBitmap.mockRejectedValueOnce(new Error("no"));
    await add();
    await pick(new File(["x"], "notes.txt"));

    expect($(".js-snackbar-message").textContent).toBe(
      "Chrome cannot read this image",
    );
    expect(logo().hidden).toBe(true);
    expect(chrome.storage.local.set).not.toHaveBeenCalled();
  });

  it("leaves nothing behind", async () => {
    await add();
    remove();

    expect($("#stage").childElementCount).toBe(0);
    expect($("#actions").childElementCount).toBe(0);
  });
});
