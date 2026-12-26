import "./shorts-tools.css";
import { doAsync } from "./utils/do-async";
import { htmlToElement } from "./utils/html-to-element";
import { mount } from "./utils/mount";
import { addChannel } from "./utils/shorts-channel";
import { SHORTS_CLASS } from "./utils/shorts-mode";
import { addWebcam, forgetWebcam } from "./utils/shorts-webcam";
import { isSoloPlayPage } from "./utils/spa-router";

const STAGE_ID = "cbt-shorts-stage";

// Per tab: a refresh or the next target keeps the layout, other tabs do not
// get it.
const STORAGE_KEY = "cbt-shorts";

/** What cssbattle shows in place of a score before the first submission. */
const NO_SCORE = "-";

const DOM_ROWS = "--cbt-dom-rows";

const EDITING_KEYS = ["Enter", "Backspace", "Delete"];

mount("shorts-tools", {
  when: isSoloPlayPage,
  selectors: {
    header:
      '[class^="Editor-module"] > .item__header > .header__extra-info > .hstack',
    editor: "[contenteditable]",
  },
  init({ header, editor }, onCleanup, signal) {
    let stop = null;

    function enter() {
      sessionStorage.setItem(STORAGE_KEY, "on");
      stop = showStage({ header, editor }, exit);
    }
    function exit() {
      sessionStorage.removeItem(STORAGE_KEY);
      forgetWebcam();
      leave();
    }
    function leave() {
      stop?.();
      stop = null;
    }
    onCleanup(leave);

    // The entry belongs to mode-menu.js, which mounts independently.
    doAsync(
      () => {
        const entry = document.getElementById("shorts-mode-toggle");
        if (null === entry) {
          return false;
        }
        function onClick(event) {
          event.preventDefault();
          if (null === stop) {
            enter();
          } else {
            exit();
          }
        }
        entry.addEventListener("click", onClick);
        onCleanup(() => entry.removeEventListener("click", onClick));
        return true;
      },
      { name: "shorts-tools:menu-item", signal },
    )();

    if ("on" === sessionStorage.getItem(STORAGE_KEY)) {
      enter();
    }
  },
});

/**
 * Lays the battle out around a 9:16 stage. The stylesheet does the moving:
 * cssbattle's nodes stay where React put them.
 *
 * @returns {() => void} Takes the page back to its own layout.
 */
function showStage({ header, editor }, onExit) {
  const stage = htmlToElement(stageTemplate());
  const actions = htmlToElement(
    `<div id="cbt-shorts-actions">
      <button type="button" id="cbt-shorts-exit" class="button">Exit Shorts</button>
    </div>`,
  );
  actions.firstElementChild.addEventListener("click", onExit);
  const removeChannel = addChannel(stage, actions);
  const removeWebcam = addWebcam(stage, actions);

  // On <body> rather than in a header: a way out React cannot take away.
  document.body.append(stage, actions);
  document.body.classList.add(SHORTS_CLASS);

  // The score is that of the code on screen: hidden until one comes in after
  // the last edit, so that an earlier attempt never sits next to a new one.
  let staleScore = null;

  function render() {
    const score = lastScore();
    const fresh =
      null !== staleScore && ![staleScore, NO_SCORE].includes(score);
    setText(stage, "place", placeName());
    setText(stage, "title", battleTitle());
    setText(stage, "chars", textOf("#nb-minified-characters"));
    setText(stage, "score", fresh ? `★ ${score}` : "");
    // The code stops above the tree of the DOM, however many tags it has.
    document.body.style.setProperty(
      DOM_ROWS,
      document.querySelectorAll("#dom-tool .dom-element").length,
    );
  }
  function onEdit() {
    staleScore = lastScore();
    render();
  }
  function onKeyDown({ key, ctrlKey, metaKey }) {
    // Not the shortcuts, Cmd+Enter submits, nor the moves of the caret.
    const types = 1 === key.length || EDITING_KEYS.includes(key);
    if (types && !ctrlKey && !metaKey) {
      onEdit();
    }
  }

  // The texts mirrored come from nodes React replaces at will, so the page is
  // watched rather than each of them. The stage is a sibling of `root`:
  // writing on it does not wake the observer up.
  const root = document.querySelector(".page-wrapper") ?? header;
  const observer = new MutationObserver(render);
  observer.observe(root, {
    childList: true,
    characterData: true,
    subtree: true,
  });
  // CodeMirror may edit through an EditContext, which fires no input event.
  editor.addEventListener("keydown", onKeyDown);
  editor.addEventListener("paste", onEdit);
  render();

  return () => {
    observer.disconnect();
    editor.removeEventListener("keydown", onKeyDown);
    editor.removeEventListener("paste", onEdit);
    document.body.classList.remove(SHORTS_CLASS);
    document.body.style.removeProperty(DOM_ROWS);
    removeChannel();
    removeWebcam();
    actions.remove();
    stage.remove();
  };
}

function setText(stage, name, text) {
  stage.querySelector(`.cbt-shorts__${name}`).textContent = text;
}

function textOf(selector) {
  return (document.querySelector(selector)?.textContent ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

const BREADCRUMBS = '[class^="Header-module"][class$="breadcrumbs"]';

/** "Battles" or "Daily Targets". */
function placeName() {
  return textOf(`${BREADCRUMBS} > a`);
}

/** "#1. Simply Square", or the date of a daily target. */
function battleTitle() {
  return textOf(`${BREADCRUMBS} > :last-child`);
}

/** The first box is the last score, the second one the high score. */
function lastScore() {
  return textOf(".score-container .leaderboard-stats-box .hstack") || NO_SCORE;
}

function stageTemplate() {
  return `<div id="${STAGE_ID}">
    <div class="cbt-shorts__header">
      <div class="cbt-shorts__names">
        <span class="cbt-shorts__place"></span>
        <span class="cbt-shorts__title"></span>
      </div>
      <div class="cbt-shorts__chars"></div>
    </div>
    <div class="cbt-shorts__captions">
      <div>Output <span class="cbt-shorts__score"></span></div>
      <div class="cbt-shorts__target">Target</div>
    </div>
  </div>`;
}
