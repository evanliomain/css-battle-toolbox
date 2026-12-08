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

/**
 * What this module added, node by node. The solo page carries these very classes
 * from cssbattle itself, so removing "every node with the class" on leaving would
 * strip them from the real layout: only what we put there is ours to take back.
 */
const tagged = new Map();

/** Tags whatever column is on the page. Idempotent. */
export function tagVersusColumns(root = document) {
  COLUMNS.forEach(({ selector, cls, filter = () => true }) => {
    root.querySelectorAll(selector).forEach((node) => {
      if (!filter(node) || node.classList.contains(cls)) {
        return;
      }
      node.classList.add(cls);
      tagged.set(node, [...(tagged.get(node) ?? []), cls]);
    });
  });
}

/** Takes back the classes this module added, and only those. */
export function untagVersusColumns() {
  tagged.forEach((classes, node) => node.classList.remove(...classes));
  tagged.clear();
}

let observer = null;
let timer = 0;

function stop() {
  observer?.disconnect();
  observer = null;
  clearTimeout(timer);
  timer = 0;
  untagVersusColumns();
}

// The editor mutates on every keystroke: tag once per tick, not per mutation.
function schedule() {
  if (0 !== timer) {
    return;
  }
  timer = setTimeout(() => {
    timer = 0;
    tagVersusColumns();
  }, 0);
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
