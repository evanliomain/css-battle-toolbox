# 2.6.2

- Fix: The "Visible" and "On by default" switches of the output code tools can be toggled with the mouse in the options page

# 2.6.1

- Shorts mode: Turn the webcam on or off with `Ctrl+0`, without leaving the keyboard. The tooltip of the Webcam button reminds you of it

# 2.6.0

- Shorts mode: Film your battle for a YouTube Short. From the toolbox menu, your code, the DOM tree, the output and the target gather on a 9:16 stage in the middle of the screen, with the name of the battle, the number of characters and the score you just got. Every button stays beside it, and the code keeps clear of what YouTube lays over a Short
- Shorts mode: Put your webcam in place of the target, which moves beside the stage so that you still see it. Pick the webcam next to the button
- Shorts mode: Sign your Shorts with the logo, the name, the link and the color of your channel, from the Channel button beside the stage

# 2.5.0

- Versus: The tools are back in Versus battles, next to the editor, the preview and the target. They no longer touch the timer nor your opponent's preview, and the solo and daily battles stay as they are
- Versus: The code cssbattle restores after a refresh is no longer replaced by the template

# 2.4.2

- Fix: The tools work again on the solo and daily battles, where the Versus support had taken the output, target and editor classes off the page

# 2.4.1

- Versus: revert versus, didn't work on daily anymore

# 2.4.0

- Versus: The tools now show up in a Versus room, next to the editor, the output and the target, as they do in a solo battle. The leaderboard stays on solo battles, a room having none

# 2.3.1

- DOM tool: The tag names stay upright at the corner of each shape when the `html` is moved or turned, as by an `offset` or a `rotate`, instead of turning and sliding with it
- DOM tool: Hovering the `html` or the `body` paints their box model on the element itself, through its transforms, instead of in the top-left corner of the output. Each margin is drawn on its own side, not as a band as wide as the widest one
- DOM tool: The background mode no longer fills the whole output with the color of the `body`

# 2.3.0

- Border-image tool: With the caret in a `border-image` value, see its nine pieces numbered around the element in the output, and in a panel opening under the output, the image cut by its slices next to the element and its widths, then each piece laid out as in the border, telling in plain words how it is resized, stretched or tiled and why it is missing. Drag the slices, widths and outsets, play the pieces to their place one by one, switch a repeat or `fill`, and press a piece to see it alone

# 2.2.0

- Border-shape tool: With the caret in a `border-shape` value, drag the points of its shapes right on the element in the output, as for a `clip-path`. A single shape, stroked along the border, is drawn halfway through it; two shapes, the outer and the inner edges of the border, are drawn on the border box and the padding box, or on the box written after each. The shape the caret stands in comes on top, the other one fades. The ready-made shapes replace the shape the caret stands in, and the tool can be hidden in the options on its own
- Clip-path and border-shape tools: Each point takes its own color, out of 30, and its values in the code take the same, to tell at once which numbers move which point. The points that cannot move keep their color, faded
- Clip-path and border-shape tools: A position written with a single value, like `to 94pt` or `at left`, keeps a single value once dragged, along its axis: the other one stays `center`, which follows each element the rule styles, instead of a length added that moved the shape on all but one
- Snippet tool: `border-shape` only suggests the values valid where you type them: up to two shapes, each followed by its box, `half-border-box` included

# 2.1.2

- Clip-path tool: The points written in `lh`, `ch`, `ex`, `cap` and the other units only the output knows show and drag too, instead of leaving the shape without them
- Clip-path tool: The shape follows the rotations, scales and skews of the element's parents, as a `scale:-1 1` on the `body` or a `rotate` on the `html`
- Clip-path tool: The shape stands out on light outputs too, and its points stay round and of the same size whatever the element's scale

# 2.1.1

- Clip-path tool: A switch at the top right of the bar of ready-made shapes takes the shape off the output, to see it, or its difference with the target, as it is while tuning the numbers in the code
- Clip-path tool: The points beyond the output show and drag too, over the panels around it, and keep their colors when the difference is shown

# 2.1.0

- Clip-path tool: With the caret in a `clip-path` value, drag the points of its shape right on the element in the output, as on Clippy, and the code follows. It works with `polygon()`, `circle()`, `ellipse()`, `inset()`, `rect()`, `xywh()` and `shape()`: add a point from the middle of a side, with the command of your choice in a `shape()`, remove one with a double press, or start from a ready-made shape

# 2.0.0

- Output tool: Set up groups of output tools in the options, then switch them all at once from the buttons left of the output, or with Ctrl+1, Ctrl+2…
- Screenshot tool: The 📷 button left of the output tools takes the output, with the tools switched on, and the DOM panel below it, to download as a PNG, copy, or both. Taking the tab's image needs the new permission to read your data on all websites, which Chrome asks you to accept on update
- Snippet tool: The editor suggests the target colors, and `transparent`, wherever CSS accepts a color
- Snippet tool: The properties used in cssbattle solutions, such as `background`, `border`, `clip-path`, `font` or `rotate`, only suggest the values valid where you type them, instead of every CSS keyword: gradients and their arguments, the usual angles in degrees, `var()`, `calc()`…
- Ruler tool: Hover the target to see rulers and the cursor position, in target pixels
- Options: Hide Submit and Hide Top solution work again, now that CssBattle dates its battles like `Sep 30, 2026`
- Minify: Drop what the CSS does not need: the unit of a zero length (`0px` becomes `0`), useless signs and zeros (`+5`, `-0`, `01`), the space before `!important`, extra `;` and empty rules, the spaces around `*` in `calc()`, needless quotes (`font-family:"Arial"`, `[a="b"]`), and `font:0 ""` becomes `font:0""`
- Minify: Write big and small numbers in scientific notation when shorter, `10000px` becomes `1e4px`
- Minify: Drop `px` where quirks mode reads a number as pixels, `margin:10px 20px` becomes `margin:10 20`, but not in shorthands like `border` nor in functions
- Minify: Drop the default values: repeated sides (`margin:1 2 3 2` becomes `margin:1 2 3`), `translate(10px,0)`, `scale(2,2)`, `border:none` becomes `border:0`, `background:red none repeat scroll 0 0` becomes `background:red`, `currentColor` in `border`, `outline` and `box-shadow`, `font-weight:bold` becomes `700`
- Minify: Pick the shortest angle unit, `360deg` becomes `1turn`, and `:nth-child(2n+1)` becomes `:nth-child(odd)`
- Minify: Compute `calc()` on constants, `calc(100px - 10px)` becomes `90px`
- Minify: Drop the `#` of a hex color in `color`, `background-color` and `border-color`, `color:#84271C` becomes `color:84271C`, except where quirks mode reads it otherwise: 4 or 8 digits, 3 digits starting with a digit (`1ea` is `#0001ea`) and exponents like `1e0`
- Minify: Keep the spaces around `+` and `-` in `calc()`, `min()`, `max()`…, `calc(1px+1em)` was invalid, and drop the ones around `*`

# 1.2.7

- Leaderboard tool: Show player names as plain text, so a name can no longer inject HTML into the battle page
- Output tool: Keep your Target on output and Grid defaults when CssBattle renders its checkboxes late
- Increment tool: Fix the crash when entering increment mode before clicking into the editor
- Increment tool: Moving to another line no longer leaves the previous line's number highlighted, and incremented along
- Increment tool: The button hints now show your own keyboard shortcuts, not the default ones
- Increment tool: Clicking a number selects it as soon as increment mode is on, and no longer once it is off
- Unit tool: The px buttons convert decimal values whole, `1.5em` became `1.80px`
- Unit tool: A value rounded to 0 shows as `0in`, instead of `.n`
- Unit tool: Leave out the units your browser does not support, instead of showing `Infinitycap`
- Unit tool: List every value within the tolerance before the close ones, shortest first
- Core: A tool that fails to start is fully undone before it retries, so it never shows up twice
- Color tool: Accept short hex colors like `#f00`, and colors with an alpha
- Color tool: Each suggestion previews the exact color it gives, no longer a rounded one
- Leaderboard tool: No more `null` for empty slots, or as your rank on a battle you have not played
- Leaderboard tool: Players tied on a rank each get their own line, instead of one merged `dan,eve` line
- Score tool: The top solution gets its Copy button however CssBattle adds it to the page
- Unit tool: Clicking a result copies it even when what you typed has a quote in it
- Prettify: Keep the three values of `.5.0.1ch`, the middle `0` was lost
- Prettify: Separate a decimal glued to a word, `solid.6lh` becomes `solid 0.6lh`
- Leaderboard tool: A player without avatar or score no longer shows a broken image or `undefined`

# 1.2.6

- DOM tool: Refacto of the outline DOM to build a ghost iframe, so they follow transforms, inherited transforms and any border shape
- DOM tool: Add an eye on each layer to hide it in the output, its outline stays visible
- Options: redesign the option page
- Minify: Remove leading 0 of a negative decimal, `-0.56lh` becomes `-.56lh`
- Minify: Remove spaces between `~` and `*`, `p ~ *` becomes `p ~*`
- Editor: Keep your code on page refresh, instead of getting the template back

# 1.2.5

- DOM tool: Add corner-shape and border-shape to fake DOM.
- DOM tool: Fix z-index stacking issue
- Layout: Add option to hide the battle mode pill
- Core: Fix the need to reload page to see tools

# 1.2.4

- Target tool: Add a link to CssBattle Previewer

# 1.2.3

- Fix output tool, slide'n compare can be now disabled by default again

# 1.2.2

- Fix character tool, incrementor tool and option menu due to a css class change in CssBattle DOM.

# 1.2.1

- Prettify: Add a space between ) and -
- Target tool: Add a copy image url button

# 1.2.0

- Leaderboard tool: Add the top 10 leaderboard and your rank
- Minify: Remove space between an hexa color and a number starting by 0.xx
- Minify: Remove space between quote and unit in font
- Minify: Optimize 0 0.x case into .0.x

# 1.1.6

- DOM tool: Remove trailling .00 in round DOM dimensions
- Character tool: Add option to hide the number of characters
- Minify: Fix wrong space remove between % and -
- Unit tool: Handle angle unit convertion

# 1.1.5

- Increment tool: Toggle increment shortcut last letter is now configurable
- DOM tool: Round the width and height
- Unit tool: Add 2 buttons to convert all px to shortest unit, and vice versa

# 1.1.4

- Score button: make them smaller and fix creation on side panel change
- Output tool: default output tool activation is now configurable

# 1.1.3

- Output tool: Hide outline when Slide & compare is active

# 1.1.2

- DOM tool: Fix flashing effect when highlight overlap dom-element

# 1.1.1

- DOM tool: Apply transform and border-radius to replicate dom element
- DOM tool: Move dom tool just below the output target to made screenshot without score

# 1.1.0

- Add new DOM tool
- Fix minification on unbreakable spaces
- Fix features when editor is not initialized

# 1.0.5

- Fix the today compute

# 1.0.4

- Add unit tests on minification and fix `word .x` issues

# 1.0.3

- Fix missing whitespace when missing ; #5
- Reduce gap between checkbox and icon output tool #2
- Fix output tool tooltip alignment #2

# 1.0.2

- Add unit tests on minification and fix `.x0y` issues

# 1.0.1

- Fix links to external tools

# 1.0.0

- Add increment mode on editor
- Add a link to CSS Battle Toolbox settings
- Fix wrong space remove for `xq .y` to `xq .y` where `q` is a css unit.

# 0.0.0.9

- Fix wrong space remove for `x .y`.

# 0.0.0.8

- Add tolerance input in unit golf tool
- Fix hiding output tool label on Opera GX
- Fix options save
- Hide Global stats, Twitter button and Sponsor is now in extension configuration

# 0.0.0.7

- Fix the today compute

# 0.0.0.6

- Add the html tag name near the html tag outline

# 0.0.0.5

- Add unit tests on minification and fix `font`and `.x .y` issues

# 0.0.0.4

- Extension is now configurable, go to options of the extension, and you can choose which part of the UI you want to hide
- Add configuration to alter the difference tool: you can invert color (black to white), and increase the brightness. The compare tool is also disabled when diff is active.
- Add configuration to set your default code template for new battle and daily target
- Add configuration to use the x2 image for difference tool

# 0.0.0.3

## Bug fixes:

- Fix critical bug on chrome 130: upgrade vite and @crxjs/vite-plugin dependancies

# 0.0.0.2

## Output code tools:

- Replace all labels by icons to save space (in order to add more tools)
- Add tooltip on checkbox icon labels
- Display your html tags outline/background on your code output

## Color tools:

- The color tools is now base only on https://48dvyq.csb.app/ and it display more matching colors
- Add an empty color button on background color input
- Add tooltip on the color button

## Source code tools:

- Handle the trailing `font: 10%a''` minification and prettification by removing/adding trailing `'` or `"`
- Prettification now replace `#0000` by `transparent`
- Prettification does not add unecessary line when their are no html tags
- Add tooltip on the minified code character counter

Add this changelog to keep track of changes across version.

# 0.0.0.1

First version of the extension, featuring :

## Source code tools:

- Code minification
- Code prettification with prettier
- Print, on the fly, the number of characters your code should be once minified
- Replace default skeleton by a shorter and more helpfull one.

## Output code tools:

- Display a grid on your code output
- Display the target on your code output

## Unit tools:

- A tool to find shorter css unit (integration of https://u9kels.csb.app/)

## Color tools:

- A tool to find shorter css color in hexa (integration of a mix of https://48dvyq.csb.app/ and https://codepen.io/SelenIT/pen/JaeYpM)

## Remove content:

- Remove ads panel
- Remove share button
- Remove global stats
- Remove code golf explaination on battle
