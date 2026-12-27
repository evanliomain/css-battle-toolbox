A set of tools for Css Battle, directly in the battle interface.

Features :

- 🗜️ Minify your code
- 🎨 Prettify your code (with prettier)
- 📐 Display a grid on your code output
- 👻 Display the target on your code output
- 📏 Display rulers and the cursor position when hovering the target
- 🖍️ Autocomplete the target colors in the editor, wherever CSS accepts a color
- ✂️ Autocomplete only the valid values of the properties used in cssbattle solutions (`background`, `border`, `clip-path`, `border-shape`, `rotate`…)
- 🔷 Edit a `clip-path` with the mouse, right on your code output: drag the points of `polygon()`, `circle()`, `ellipse()`, `inset()`, `rect()`, `xywh()` and `shape()`, each point in its own color, as its values in the code, add or remove polygon points, or start from a ready-made shape (like https://bennettfeely.com/clippy/)
- 🔶 Edit a `border-shape` the same way: drag the points of the shape stroked along the border, or of the outer and inner shapes the border fills, each in its own reference box
- 🖼️ See how a `border-image` is cut and laid out: its nine pieces numbered around the element on your code output, and in a panel opening under the output, the image cut by its slices next to the element and its widths, then the nine pieces laid out as in the border, each telling in plain words how it is resized, stretched or tiled and why it is missing. Drag the slices, widths and outsets, play the pieces to their place one by one, switch a repeat or `fill`, and press a piece to see it alone
- ⛓️ Display your html tags outline/background on your code output
- 🎚️ Switch all the output tools at once with groups you set up in the options
- 📱 A Shorts mode to film your battle in 9:16: what the audience watches on a stage in the middle, every button beside it, your webcam in place of the target if you like (`Ctrl+0` to switch it on or off), signed with your channel
- 📷 Screenshot your code output, with the output tools switched on, and the DOM panel below it
- 🏆 Display the top 10 leaderboard and your rank
- 🤏 A tool to find shorter css unit (integration of https://u9kels.csb.app/)
- 🤏🏾 A tool to find shorter css color in hexa (integration of https://48dvyq.csb.app/)
- ± A tool to increase/decrease numbers in editor with keyboard shortcut, even with a multi-selection
- 📋 A tool to see DOM structure just below your code output
- 🔢 Print, on the fly, the number of characters your code should be once minified
- 🦴 Replace default skeleton by a shorter and more helpfull one.
- 🙈 You can hide any almost any part of the interface, including tools bring with this extension.
- ☯ You can invert color of the difference tool
- 🎛️ You can configure your default code template for new battle and daily target

Minification and prettification work well with code style like :

```html
<!-- Some html -->
<style>
  // Some css
<style>
```

PR are well come ;).

# How to contribute

You should have nodejs installed on your machine. I suggest you to use a node version manager like :

- [nvm](https://github.com/nvm-sh/nvm) : `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash`
- [nvm-windows](https://github.com/coreybutler/nvm-windows)
- [n](https://github.com/tj/n)

## Install dependancies

1. Install dependancies with `npm install`

## Build extension locally

1. Run `npm run build`
2. Open your browser and navigate to chrome://extensions/
3. Toggle development mode if needed
4. Load unpacked extension as describe here: https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked
5. Choose `dist` directory as the extension

## Run and serve extension locally

In order to develop and see changes, you should run and serve the extension locally.

1. Run `npm start`
2. Open your browser and navigate to chrome://extensions/
3. Toggle development mode if needed
4. Load unpacked extension as describe here: https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked
5. Choose `dist` directory as the extension
6. Modify the code and it should be **reload automatically**.

## Run the tests

1. Run `npm test` to run the unit tests in watch mode
2. Run `npm run coverage` to check the coverage, it must stay at 100%
3. Run `npm run mutation` to run the mutation tests with [Stryker](https://stryker-mutator.io/) (needs Node.js 22 or later). The report is in `reports/mutation/mutation-report.html`

The mutation tests run on each pull request and on `master`. They only test again what changed since the last run (plus the static mutants that survived, whose results Stryker cannot keep up to date), and the score is posted on the pull request.

## Release a new version

1. Set the new version in `package.json` and add its section at the top of `CHANGELOG.md` (`# X.Y.Z`)
2. Merge it on `master`
3. Run `npm run release` from an up to date `master`

The script compares `package.json` and `CHANGELOG.md` with the version online on the Chrome Web Store. If they are ahead, it runs the tests and the build, then pushes a `X.Y.Z` tag. Otherwise it stops. Use `DRY_RUN=1 npm run release` to run every check without tagging.

The tag triggers the `Release` GitHub Action. It uploads the zip on the Chrome Web Store, submits it for review (it goes live once approved), and creates the GitHub release with the changelog section, as a pre-release.

Every hour, the `Announce` GitHub Action checks the version online on the Chrome Web Store. Once the pre-release is live, it posts its changelog section on Discord and turns it into the latest release. GitHub pauses this scheduled action after 60 days without activity on the repository; run it by hand (`gh workflow run announce.yml`) to turn it back on.

### One-time setup of the Chrome Web Store API and Discord

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project and enable the **Chrome Web Store API**
2. Configure the OAuth consent screen (external) and set its publishing status to **In production**, otherwise the refresh token expires after 7 days. Then create an OAuth client ID of type **Web application**, with `https://developers.google.com/oauthplayground` as authorized redirect URI
3. In the [OAuth Playground](https://developers.google.com/oauthplayground/), tick "Use your own OAuth credentials" in the settings, authorize the scope `https://www.googleapis.com/auth/chromewebstore`, then exchange the code for a refresh token
4. Copy the publisher ID from the account section of the [developer dashboard](https://chrome.google.com/webstore/devconsole)
5. Add these secrets in the GitHub repository settings: `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN`, `CWS_PUBLISHER_ID`
6. Add the Discord webhook of the announcement room in the `DISCORD_WEBHOOK_URL` secret
7. Check them with the `Check Chrome Web Store credentials` GitHub Action (`gh workflow run check-chrome-store.yml`): it only reads the item status, nothing is published

## Message commit

Stay short and easy to understand. Use gitmoji to prefix your commit message with an emoji.

## Submit PR

To contribute, submit a PR and I will review it as soon as possible.

Please do NOT take PR comment review personnaly, it just a way to keep code clean and maintenable.

Try to keep comment short and easy to understand.
Try to follow the [conventional comments](https://conventionalcomments.org/).
