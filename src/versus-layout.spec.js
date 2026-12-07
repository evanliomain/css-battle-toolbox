/**
 * @vitest-environment jsdom
 * @vitest-environment-options {"url": "https://cssbattle.dev/versus/play/abc"}
 */
import { describe, expect, it, vi } from "vitest";
import { tagVersusColumns, untagVersusColumns } from "./versus-layout";

const ROOM = `
  <div class="play">
    <div class="playChildColumn editorContainer"><div class="btn-group"></div></div>
    <div class="playChildColumn previewContainer">
      <div id="preview"><div class="item__header"></div></div>
    </div>
    <div class="playChildColumn targetContainer">
      <div id="timer"></div>
      <div id="target"><div class="item__header"></div></div>
      <div id="sponsor"></div>
    </div>
  </div>`;

describe("versus layout", () => {
  it("gives the Versus columns the solo classes", () => {
    document.body.innerHTML = ROOM;
    tagVersusColumns();

    expect(
      document.querySelector(".playChildColumn.editorContainer").className,
    ).toContain("container__item--editor");
    expect(document.querySelector("#preview").className).toBe(
      "container__item--output",
    );
    expect(
      document.querySelector(".container__item--editor .btn-group"),
    ).not.toBeNull();
  });

  it("tags only the target block that has a header", () => {
    document.body.innerHTML = ROOM;
    tagVersusColumns();

    expect(document.querySelectorAll(".container__item--target")).toHaveLength(
      1,
    );
    expect(document.querySelector("#target").className).toBe(
      "container__item--target",
    );
  });

  it("is idempotent and reversible", () => {
    document.body.innerHTML = ROOM;
    tagVersusColumns();
    tagVersusColumns();
    expect(
      document.querySelectorAll("[class*=container__item--]"),
    ).toHaveLength(3);

    untagVersusColumns();
    expect(
      document.querySelectorAll("[class*=container__item--]"),
    ).toHaveLength(0);
    expect(document.querySelector("#target").className).toBe("");
  });

  it("tags columns rendered later, and lets go when leaving the room", async () => {
    document.body.innerHTML = ROOM;
    // The module's own navigation hook ran at import, on this Versus URL.
    await vi.waitFor(() => {
      expect(document.querySelector("#preview").className).toBe(
        "container__item--output",
      );
    });

    window.history.pushState({}, "", "/daily");
    await vi.waitFor(() =>
      expect(
        document.querySelectorAll("[class*=container__item--]"),
      ).toHaveLength(0),
    );

    // Out of Versus, a re-render is left alone.
    document.body.innerHTML = ROOM;
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(
      document.querySelectorAll("[class*=container__item--]"),
    ).toHaveLength(0);
  });
});
