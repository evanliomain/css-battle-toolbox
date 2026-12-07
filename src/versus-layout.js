import { isVersusPage, onNavigate } from "./utils/spa-router";

/**
 * Versus lays the battle out in its own columns, with hashed CSS-module classes,
 * where the solo page uses `.container__item--editor|output|target`. Every tool
 * and stylesheet is written against the solo names, so rather than teach each
 * one a second set of selectors this gives the Versus columns the solo classes.
 *
 * Classes are only added, never removed by us while the room is open, and React
 * leaves them alone as long as the class prop it renders does not change.
 */
const COLUMNS = [
  {
    selector: '[class*="playChildColumn"][class*="editorContainer"]',
    cls: "container__item--editor",
  },
  {
    selector: '[class*="playChildColumn"][class*="previewContainer"] > div',
    cls: "container__item--output",
  },
  {
    selector: '[class*="playChildColumn"][class*="targetContainer"] > div',
    cls: "container__item--target",
    // The column holds other blocks; the target is the one with a header.
    filter: (node) => null !== node.querySelector(":scope > .item__header"),
  },
];

const OWN_CLASSES = COLUMNS.map(({ cls }) => cls);

/** Tags whatever column is on the page. Idempotent. */
export function tagVersusColumns(root = document) {
  COLUMNS.forEach(({ selector, cls, filter = () => true }) => {
    root.querySelectorAll(selector).forEach((node) => {
      if (filter(node)) {
        node.classList.add(cls);
      }
    });
  });
}

/** Takes the classes back, so leaving Versus leaves the page as it was. */
export function untagVersusColumns(root = document) {
  OWN_CLASSES.forEach((cls) => {
    root
      .querySelectorAll(`.${cls}`)
      .forEach((node) => node.classList.remove(cls));
  });
}

let observer = null;
let frame = 0;

function stop() {
  observer?.disconnect();
  observer = null;
  cancelAnimationFrame(frame);
  frame = 0;
  untagVersusColumns();
}

// The editor mutates on every keystroke: tag once per frame, not per mutation.
function schedule() {
  if (0 !== frame) {
    return;
  }
  frame = requestAnimationFrame(() => {
    frame = 0;
    tagVersusColumns();
  });
}

onNavigate((href) => {
  stop();
  if (!isVersusPage(href)) {
    return;
  }
  tagVersusColumns();
  // The room renders its columns after load and re-renders them between rounds.
  observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true });
});
