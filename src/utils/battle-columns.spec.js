/**
 * @vitest-environment jsdom
 */
import { beforeEach, describe, expect, it } from "vitest";
import { EDITOR, OUTPUT, TARGET } from "./battle-columns";

const header = (title) =>
  `<div class="item__header"><div class="hstack"><h3 class="header__title">${title}</h3></div></div>`;

const SOLO = `
  <div class="container container--fixed-height">
    <div class="container__item container__item--main container__item--editor" id="editor"></div>
    <div class="container__item container__item--scrollable container__item--output" id="output">${header("Code output")}</div>
    <div class="container__item container__item--scrollable container__item--target" id="target">${header("Recreate this target")}</div>
  </div>`;

const column = (name) =>
  `versus-module__F6xs4a__playChildColumn versus-module__F6xs4a__${name}`;

// The markup cssbattle renders at /versus/play/<id>.
const VERSUS = `
  <div class="versus-module__F6xs4a__playContainer">
    <div class="${column("editorContainer")}" id="editor">
      <div class="versus-module__F6xs4a__editorWrap"></div>
      <div class="btn-group btn-group--with-background"></div>
    </div>
    <div class="versus-module__F6xs4a__progressContainer"></div>
    <div class="${column("previewContainer")}">
      <div id="output">${header("Your preview")}<div class="item__content"></div></div>
      <div class="versus-module__F6xs4a__timerContainer"></div>
      <div class="item__content"><img alt="opponent"></div>
    </div>
    <div class="${column("targetContainer")}">
      <div><div>Mode, challenge, duration</div></div>
      <div id="target">${header("Recreate this target")}<div class="item__content"></div></div>
      <div></div>
    </div>
  </div>`;

describe.each([
  ["solo", SOLO],
  ["Versus", VERSUS],
])("the columns of a %s battle", (_, page) => {
  beforeEach(() => {
    document.body.innerHTML = page;
  });

  it.each([
    ["editor", EDITOR],
    ["output", OUTPUT],
    ["target", TARGET],
  ])("finds the %s, and nothing else", (id, selector) => {
    const found = [...document.querySelectorAll(selector)];
    expect(found.map((node) => node.id)).toEqual([id]);
  });
});
