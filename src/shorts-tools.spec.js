/**
 * @vitest-environment jsdom
 * @vitest-environment-options {"url": "https://cssbattle.dev/play/123"}
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function renderBattle({ wrapper = true } = {}) {
  const page = `
    <div class="Header-module__abc__breadcrumbs">
      <a href="/battles">Battles</a>
      <h2><a href="/battle/1">Battle #1</a></h2>
      <div><button>#1<span>. Simply
        Square</span></button></div>
    </div>
    <div class="Editor-module__abc__editor">
      <div class="item__header">
        <div class="header__extra-info"><div class="hstack">
          <span id="nb-minified-characters">{98}</span>
        </div></div>
      </div>
      <div contenteditable></div>
    </div>
    <div class="score-container">
      <div class="leaderboard-stats-box"><div class="hstack"><span id="last">-</span></div></div>
      <div class="leaderboard-stats-box"><div class="hstack"><span>700 {90}</span></div></div>
    </div>
    <a id="shorts-mode-toggle" href="#"></a>`;
  document.body.innerHTML = wrapper
    ? `<div class="page-wrapper">${page}</div>`
    : page;
}

const $ = (selector) => document.querySelector(selector);
const stage = () => $("#cbt-shorts-stage");
const text = (name) => $(`.cbt-shorts__${name}`).textContent;
const isOn = () => document.body.classList.contains("cbt-shorts");

// Fake timers, so the pollers every tool leaves running die with the test.
const tick = (ms = 200) => vi.advanceTimersByTimeAsync(ms);

async function mountTool() {
  await import("./shorts-tools.js");
  await tick();
}

async function enter() {
  await mountTool();
  $("#shorts-mode-toggle").click();
}

function press(key, init = {}) {
  $("[contenteditable]").dispatchEvent(
    new KeyboardEvent("keydown", { key, ...init }),
  );
}

async function scoreIs(score) {
  $("#last").textContent = score;
  await tick(0);
}

describe("shorts-tools", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.spyOn(console, "debug").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("chrome", {
      storage: { local: { get: async () => ({}) } },
    });
    sessionStorage.clear();
    renderBattle();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
    window.history.replaceState({}, "", "/play/123");
    document.body.innerHTML = "";
    document.body.className = "";
  });

  it("leaves the page alone until asked", async () => {
    await mountTool();

    expect(isOn()).toBe(false);
    expect(stage()).toBeNull();
  });

  it("enters and exits from the menu, without following the link", async () => {
    await mountTool();
    const click = new MouseEvent("click", { cancelable: true });
    $("#shorts-mode-toggle").dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(isOn()).toBe(true);
    expect(stage()).not.toBeNull();

    $("#shorts-mode-toggle").click();
    expect(isOn()).toBe(false);
    expect(stage()).toBeNull();
    expect($("#cbt-shorts-exit")).toBeNull();
  });

  it("exits from its own button, then enters again", async () => {
    await enter();
    $("#cbt-shorts-exit").click();
    expect(isOn()).toBe(false);

    $("#shorts-mode-toggle").click();
    expect(document.querySelectorAll("#cbt-shorts-stage")).toHaveLength(1);
  });

  it("forgets the webcam on the way out", async () => {
    await enter();
    sessionStorage.setItem("cbt-shorts-webcam", "on");
    $("#cbt-shorts-exit").click();

    expect($("#cbt-shorts-webcam")).toBeNull();
    expect(sessionStorage).toHaveLength(0);
  });

  it("waits for the menu, which mounts on its own", async () => {
    $("#shorts-mode-toggle").remove();
    await mountTool();
    document.body.insertAdjacentHTML(
      "beforeend",
      `<a id="shorts-mode-toggle" href="#"></a>`,
    );
    await tick();
    $("#shorts-mode-toggle").click();

    expect(isOn()).toBe(true);
  });

  it("names the battle and counts the characters", async () => {
    await enter();

    expect(text("place")).toBe("Battles");
    expect(text("title")).toBe("#1. Simply Square");
    expect(text("chars")).toBe("{98}");

    $("#nb-minified-characters").textContent = "{97}";
    await tick(0);
    expect(text("chars")).toBe("{97}");
  });

  it("shows nothing for what the page lacks", async () => {
    $("#nb-minified-characters").remove();
    $(".score-container").remove();
    await enter();
    press("a");

    expect(text("chars")).toBe("");
    expect(text("score")).toBe("");
  });

  it("watches the editor header on a page without a wrapper", async () => {
    renderBattle({ wrapper: false });
    await enter();
    $("#nb-minified-characters").textContent = "{97}";
    await tick(0);

    expect(text("chars")).toBe("{97}");
  });

  it("makes room for the tree of the DOM as it grows", async () => {
    const rows = () => document.body.style.getPropertyValue("--cbt-dom-rows");
    await enter();
    expect(rows()).toBe("0");

    // dom-tools mounts on its own, and redraws the tree on each edit.
    $(".page-wrapper").insertAdjacentHTML(
      "beforeend",
      `<div id="dom-tool"><p class="dom-element"></p><p class="dom-element"></p></div>`,
    );
    await tick(0);
    expect(rows()).toBe("2");

    $("#cbt-shorts-exit").click();
    expect(rows()).toBe("");
  });

  describe("score", () => {
    it("shows the score of the code on screen, until it is edited", async () => {
      await enter();
      press("a");
      expect(text("score")).toBe("");

      await scoreIs("612.7 {253}");
      expect(text("score")).toBe("★ 612.7 {253}");

      press("Backspace");
      expect(text("score")).toBe("");
    });

    it("keeps an earlier attempt to itself", async () => {
      await enter();
      // cssbattle loads the scores after the page.
      await scoreIs("612.7 {253}");
      expect(text("score")).toBe("");

      $("[contenteditable]").dispatchEvent(new Event("paste"));
      expect(text("score")).toBe("");
    });

    it.each([
      ["a move of the caret", "ArrowLeft", {}],
      ["a Ctrl shortcut", "s", { ctrlKey: true }],
      ["a Cmd shortcut", "Enter", { metaKey: true }],
    ])("survives %s", async (_, key, init) => {
      await enter();
      press("Enter");
      await scoreIs("612.7 {253}");
      press(key, init);

      expect(text("score")).toBe("★ 612.7 {253}");
    });
  });

  describe("navigation", () => {
    async function goTo(path) {
      window.history.replaceState({}, "", path);
      await tick(1200);
    }

    it("stays on for the next target", async () => {
      await enter();
      await goTo("/play/124");

      expect(isOn()).toBe(true);
      expect(document.querySelectorAll("#cbt-shorts-stage")).toHaveLength(1);
    });

    it("stays off for the next target once exited", async () => {
      await enter();
      $("#cbt-shorts-exit").click();
      await goTo("/play/124");

      expect(isOn()).toBe(false);
    });

    it.each(["/leaderboard", "/versus/play/123"])(
      "gives the page back on %s",
      async (path) => {
        await enter();
        await goTo(path);

        expect(isOn()).toBe(false);
        expect(stage()).toBeNull();
        $("#shorts-mode-toggle").click();
        expect(isOn()).toBe(false);
      },
    );
  });
});
