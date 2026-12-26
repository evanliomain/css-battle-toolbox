/** On <body> while the battle is laid out for a YouTube Short. */
export const SHORTS_CLASS = "cbt-shorts";

export function isShortsMode() {
  return document.body.classList.contains(SHORTS_CLASS);
}
