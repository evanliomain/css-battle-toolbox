import { defineManifest } from "@crxjs/vite-plugin";
import packageJson from "./package.json";
const { version } = packageJson;

const extensionName = "Css Battle Toolbox";

export default defineManifest(async (env) => ({
  manifest_version: 3,
  version,
  name: env.mode === "development" ? `[DEV] ${extensionName}` : extensionName,
  description:
    "A set of tools for Css Battle, directly in the battle interface.",
  icons: {
    "16": "images/favicon/favicon-16x16.png",
    "32": "images/favicon/favicon-32x32.png",
    "48": "images/favicon/mstile-70x70.png",
    "128": "images/favicon/mstile-144x144.png",
  },
  action: { default_popup: "index.html" },
  options_ui: {
    page: "src/options.html",
    open_in_tab: true,
  },
  // debugger: the match renders the code in a page no one sees, as
  // cssbattle's renderer does, and shoots it there, never on the battle page.
  // tabGroups: that page is a background tab, folded in a collapsed group.
  permissions: ["storage", "debugger", "tabGroups"],
  // <all_urls> only for the output screenshot: chrome.tabs.captureVisibleTab
  // asks for it or for activeTab, which a click in the page never grants.
  host_permissions: ["https://cssbattle.dev/*", "<all_urls>"],
  background: { service_worker: "src/background.js", type: "module" },
  content_scripts: [
    // A single block matching the whole site, because Chrome only injects
    // content scripts on a real document load. Scoping this to /play/* meant a
    // client-side navigation into a battle injected nothing at all, and the
    // tools only showed up after a refresh. Each tool now gates itself on the
    // current URL through the `when` predicate of `src/utils/mount.js`.
    {
      js: [
        "src/versus-layout.js",
        "src/unit-tools.js",
        "src/color-tools.js",
        "src/editor-buttons.js",
        "src/reset-tools.js",
        "src/save-tools.js",
        "src/score-tools.js",
        "src/output-tools.js",
        "src/autoclose-tools.js",
        "src/character-tools.js",
        "src/match-tools.js",
        "src/options-effect.js",
        "src/incrementor-tools.js",
        "src/target-tools.js",
        "src/ruler-tools.js",
        "src/snippet-tools.js",
        "src/clip-path-tools.js",
        "src/border-image-tools.js",
        "src/leaderboard-tools.js",
        "src/dom-tools.js",
        "src/mode-menu.js",
        "src/dowload-tools.js",
        "src/screenshot-tools.js",
      ],
      matches: ["https://cssbattle.dev/*"],
      run_at: "document_idle",
    },
  ],
}));
