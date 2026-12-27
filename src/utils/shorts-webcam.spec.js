/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addWebcam, forgetWebcam } from "./shorts-webcam";

const $ = (selector) => document.querySelector(selector);
const button = () => $("#cbt-shorts-webcam");
const select = () => $("#cbt-shorts-webcam-device");
const video = () => $(".cbt-shorts__webcam");
const isOn = () => document.body.classList.contains("cbt-shorts-webcam");
const toast = () => $(".js-snackbar-message")?.textContent;
const flush = () => new Promise((resolve) => setTimeout(resolve));

function fakeStream(deviceId = "b") {
  const track = new EventTarget();
  track.stop = vi.fn();
  track.getSettings = () => ({ deviceId });
  return { track, getTracks: () => [track], getVideoTracks: () => [track] };
}

let getUserMedia;
let remove;

function add() {
  remove = addWebcam($("#stage"), $("#actions"));
}

async function turnOn(stream = fakeStream()) {
  getUserMedia.mockResolvedValueOnce(stream);
  add();
  button().click();
  await flush();
  return stream;
}

describe("shorts-webcam", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    document.body.innerHTML = `<div id="stage"></div><div id="actions"></div>`;
    getUserMedia = vi.fn();
    vi.stubGlobal("navigator", {
      mediaDevices: {
        getUserMedia,
        enumerateDevices: async () => [
          { kind: "audioinput", label: "Mic", deviceId: "m" },
          { kind: "videoinput", label: "Built-in", deviceId: "a" },
          { kind: "videoinput", label: "USB", deviceId: "b" },
        ],
      },
    });
  });

  afterEach(() => {
    remove();
    vi.unstubAllGlobals();
  });

  it("asks for nothing until its button is pressed", () => {
    add();

    expect(getUserMedia).not.toHaveBeenCalled();
    expect(isOn()).toBe(false);
    expect(select().hidden).toBe(true);
  });

  it("tells its shortcut with the site's tooltip", () => {
    add();

    expect(button().classList).toContain("hint--top");
    expect(button().dataset.hint).toBe("Webcam (Ctrl+0)");
    // The browser would show its own on top.
    expect(button().hasAttribute("title")).toBe(false);
  });

  it("shows the picture, without the sound", async () => {
    const stream = await turnOn();

    expect(getUserMedia).toHaveBeenCalledWith({
      audio: false,
      video: {
        deviceId: { ideal: "" },
        width: { ideal: 1280 },
        height: { ideal: 960 },
      },
    });
    expect(video().srcObject).toBe(stream);
    expect(video().muted).toBe(true);
    expect(isOn()).toBe(true);
    expect(button().getAttribute("aria-pressed")).toBe("true");
  });

  it("lists the webcams, the current one selected", async () => {
    await turnOn();

    expect(select().hidden).toBe(false);
    expect([...select().options].map(({ text }) => text)).toEqual([
      "Built-in",
      "USB",
    ]);
    expect(select().value).toBe("b");
  });

  it("switches to another webcam, and remembers it", async () => {
    const first = await turnOn();
    getUserMedia.mockResolvedValueOnce(fakeStream("a"));
    select().value = "a";
    select().dispatchEvent(new Event("change"));
    await flush();

    expect(first.track.stop).toHaveBeenCalledOnce();
    expect(getUserMedia.mock.lastCall[0].video.deviceId).toEqual({
      ideal: "a",
    });
    expect(localStorage.getItem("cbt-shorts-webcam-device")).toBe("a");
    expect(select().value).toBe("a");
  });

  it("turns the webcam off for good", async () => {
    const { track } = await turnOn();
    button().click();

    expect(track.stop).toHaveBeenCalledOnce();
    expect(video().srcObject).toBeNull();
    expect(isOn()).toBe(false);
    expect(button().getAttribute("aria-pressed")).toBe("false");
    expect(select().hidden).toBe(true);

    remove();
    add();
    expect(getUserMedia).toHaveBeenCalledOnce();
  });

  it("gives the target back when the webcam is unplugged", async () => {
    const { track } = await turnOn();
    track.dispatchEvent(new Event("ended"));

    expect(isOn()).toBe(false);
  });

  it("comes back on the next target, unless forgotten", async () => {
    const { track } = await turnOn();
    remove();
    expect(track.stop).toHaveBeenCalledOnce();
    expect(isOn()).toBe(false);
    expect(video()).toBeNull();
    expect(button()).toBeNull();
    expect(select()).toBeNull();

    getUserMedia.mockResolvedValueOnce(fakeStream());
    add();
    await flush();
    expect(isOn()).toBe(true);

    remove();
    forgetWebcam();
    add();
    expect(getUserMedia).toHaveBeenCalledTimes(2);
  });

  it("does not start when turned off while Chrome was asking", async () => {
    const stream = fakeStream();
    getUserMedia.mockResolvedValueOnce(stream);
    add();
    button().click();
    button().click();
    await flush();

    expect(stream.track.stop).toHaveBeenCalledOnce();
    expect(isOn()).toBe(false);
  });

  it.each([
    ["NotAllowedError", /allow it for this site/],
    ["NotFoundError", /No webcam found/],
    ["NotReadableError", /already in use/],
    ["AbortError", /did not start/],
  ])("keeps the target and tells why on %s", async (name, message) => {
    getUserMedia.mockRejectedValueOnce(new DOMException("", name));
    add();
    button().click();
    await flush();

    expect(isOn()).toBe(false);
    expect(toast()).toMatch(message);
    expect(sessionStorage).toHaveLength(0);
  });

  it("stays quiet about a refusal that no longer matters", async () => {
    getUserMedia.mockRejectedValueOnce(new DOMException("", "NotAllowedError"));
    add();
    button().click();
    button().click();
    await flush();

    expect(toast()).toBeUndefined();
  });

  describe("keyboard shortcut", () => {
    /** Dispatches a keydown from the editor, which has the focus. */
    function press(init) {
      const event = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        ...init,
      });
      $("#editor").dispatchEvent(event);
      return event;
    }

    let editor;

    beforeEach(() => {
      document.body.insertAdjacentHTML("beforeend", `<div id="editor"></div>`);
      editor = vi.fn();
      $("#editor").addEventListener("keydown", editor);
    });

    it.each([
      ["Ctrl+0", { code: "Digit0", key: "0" }],
      ["Ctrl+0 on an AZERTY keyboard", { code: "Digit0", key: "à" }],
      ["Ctrl+0 on the numeric keypad", { code: "Numpad0", key: "0" }],
    ])("turns the webcam on, then off, with %s", async (_, init) => {
      const stream = fakeStream();
      getUserMedia.mockResolvedValueOnce(stream);
      add();

      const event = press({ ctrlKey: true, ...init });
      await flush();
      expect(isOn()).toBe(true);
      expect(event.defaultPrevented).toBe(true);
      expect(editor).not.toHaveBeenCalled();

      press({ ctrlKey: true, ...init });
      expect(isOn()).toBe(false);
      expect(stream.track.stop).toHaveBeenCalledOnce();
    });

    it("toggles once while the key is held down", async () => {
      getUserMedia.mockResolvedValueOnce(fakeStream());
      add();
      press({ ctrlKey: true, code: "Digit0" });
      const held = press({ ctrlKey: true, code: "Digit0", repeat: true });
      await flush();

      expect(isOn()).toBe(true);
      expect(held.defaultPrevented).toBe(true);
      expect(editor).not.toHaveBeenCalled();
    });

    it.each([
      ["without Ctrl", { code: "Digit0" }],
      ["with Shift", { ctrlKey: true, shiftKey: true, code: "Digit0" }],
      ["with Alt", { ctrlKey: true, altKey: true, code: "Digit0" }],
      ["with Cmd", { ctrlKey: true, metaKey: true, code: "Digit0" }],
      ["for another digit", { ctrlKey: true, code: "Digit1" }],
    ])("lets the key through %s", (_, init) => {
      add();
      const event = press(init);

      expect(getUserMedia).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
      expect(editor).toHaveBeenCalledOnce();
    });

    it("gives the key back once removed", () => {
      add();
      remove();
      const event = press({ ctrlKey: true, code: "Digit0" });

      expect(getUserMedia).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
    });
  });
});
