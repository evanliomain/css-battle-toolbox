/**
 * The three columns of a battle, on the solo page (daily targets and battles)
 * and in a Versus room.
 *
 * Versus has its own layout, with hashed CSS-module classes, and its preview and
 * target columns hold other blocks too (timer, opponent's preview, settings):
 * ours is the block with a header.
 *
 * Only selectors: nothing is written on the page. Adding the solo classes to the
 * Versus columns used to bring cssbattle's own solo styles along, and taking them
 * back broke the solo page.
 *
 * `:where()` keeps the weight of the solo class alone. The stylesheets spell the
 * same selectors out, having no access to these.
 */
export const EDITOR =
  ':is(.container__item--editor, :where([class*="versus"][class*="editorContainer"]))';

export const OUTPUT =
  ':is(.container__item--output, :where([class*="versus"][class*="previewContainer"] > :has(> .item__header)))';

export const TARGET =
  ':is(.container__item--target, :where([class*="versus"][class*="targetContainer"] > :has(> .item__header)))';
