# Contributing

Corrections, clearer wording, better analogies, new cards and new figures are all welcome.
By contributing you agree that your contribution is dedicated to the public domain under
CC0 1.0, like the rest of the project.

## The quickest useful contribution

Open an issue that names the card (its title or step number), says what is wrong or unclear,
and, for a factual point, links a source. You do not need to touch any code.

## Set up

You need Node 18 or later.

```
npm install
npm run check     # validates content/ and stops; no browser needed
npm run build     # writes site/index.html and site/no-links.html
npx playwright install chromium   # once, for the tests
npm test
```

## Where things are

```
content/              everything a reader sees, as YAML
  overview.yaml         the pipeline card and the five phases
  stages/NN-name.yaml   one file per stage: the stage, its steps, and the cards under them
  background.yaml       the history timeline and its four cards
  glossary.yaml         every defined term (also drives the dotted-word pop-ups)
  sources.yaml          the two source lists
  citations.yaml        short citations for the "Source:" line under a card
  people.yaml           the "People and papers" card
src/                  the page itself
  page.html             page shell and all styles
  engine.js             zooming, navigation, depth setting, pop-ups, outline view
  figures*.js           the figures, one small function each
tools/                the build: load.mjs reads content/, prep.mjs renders math and marks
                      terms, build.mjs writes the single-file pages
tests/                browser tests
notes/                teaching notes
.github/workflows/    rebuilds and republishes the map on every push to main
site/                 the built pages; created by the build, not kept in git
```

## How a card is written

A card is a YAML mapping. Cards nest under `cards`, to any depth.

```yaml
- id: descent                 # unique, used in links (#descent); do not rename lightly
  kind: step                  # stage, step, detail, or tech (shown only at Technical depth)
  title: Update the weights
  summary: Move every weight a small step in the direction that lowers the loss.
  body: |-
    Paragraphs are separated by a blank line. **Bold** marks a term being defined.
    [[code]] sets a short piece of code. $w_i$ sets inline math, in TeX.
  sources: [kingma2014, [brown2020, Table 2.2]]   # keys from citations.yaml, with an optional locator
  further: {title: ..., url: ..., why: ...}       # at most one outside link; use sparingly
  side:                       # the side column; see the table below
    fig: surface
  cards: [...]
```

Stage and step cards have a `summary`, the one line under the title. Detail and tech cards
have a `tag` instead, the small label above the title, such as `tag: Worked example`.

### Side-column blocks

| Key | Value | Shows |
|---|---|---|
| `io` | `[in, out]` | What goes into a stage or phase and what comes out |
| `lens` | text | The "Strategic lens" box |
| `plain` | `[analogy, where it stops]` | The "In plain terms" box |
| `note` | `[heading, text]` | A boxed note |
| `myth` | `[belief, what is true]` | A common belief set against the facts |
| `nums` | `[[number, label], ...]` | Large figures with captions |
| `tbl` | `{h: [headers], r: [[row], ...], t: title, mono: 1}` | A table; `t` and `mono` are optional |
| `flow` | `[step, ...]` | A numbered sequence; add `loop: 1` if it repeats |
| `ex` | `[title, text]` | A worked example in fixed-width type; a line starting `# ` is a heading |
| `code` | `[title, text]` | A code listing |
| `math` | `{t: title, k: [TeX, ...], dl: [[symbol, meaning], ...]}` | Display formulas with a legend |
| `eq` | `[formula, [[symbol, meaning], ...]]` | A plain-text formula with a legend |
| `fig` | name | A figure from `src/figures*.js` |
| `img` | `[key, description]` | An optional third-party figure; see `figures/README.md` |
| `cap` | text | A caption under the blocks above |
| `srcside` | `1` | Puts the source line in the side column when the text column is full |
| `wide` | `1` | No side column; the text takes the full width |

Blocks appear in a fixed order whatever order you write them in.

## Every card is a fixed sheet

Cards do not scroll. Each one is laid out on a sheet of 1600 by 1000 units, and its text has
to fit. A step with tiles under it holds roughly 550 to 700 characters of body text; a detail
card somewhat more. `npm test` opens every card in both editions and names any that overflow,
with the number of units to cut. When a card is full, cut words, move the source line with
`srcside: 1`, or split the idea into a card underneath.

## Conventions the text follows

- **Lead with the point.** A card's first sentence says what the thing is, in plain words.
- **Define every term.** If a card uses a term of art, the term is in `glossary.yaml`.
- **One idea per card.** Depth comes from the cards underneath, not from a longer card.
- **Analogies carry their limit.** An "In plain terms" box says where the comparison stops.
- **Numbers have sources.** A card that quotes a figure or a finding cites it, and the
  citation was read, not remembered. Arithmetic on a card should be reproducible from the
  card. Code on a card should have been run as printed.
- **Contested questions are shown as contested.** Give each side its best case and say what
  the evidence does and does not show.
- **The map stands alone.** No "as discussed in class". Material for instructors goes in
  `notes/`.
- **Outside links are rare.** A card should not need one to make sense, because
  `no-links.html` removes them all.

## Adding things

**A glossary term.** Add an entry to `glossary.yaml` with the id of the card that explains
it. Wherever the term appears in card text it gets a dotted underline and a pop-up, up to four
terms per card, rarest first. If a word is marked somewhere in its everyday sense, list that
card under `not_on`.

**A citation.** Add a key to `citations.yaml`, then cite it from a card with `sources`. Add
the work to `sources.yaml` if it belongs in the reading lists.

**A figure.** Add a function to one of the `src/figures*.js` files:
`FIG.myname = el => { el.innerHTML = ... }`, and point a card at it with `fig: myname`. Use
the existing figures as patterns. Draw with the page's colour variables so both themes work,
keep text at 18 units or larger in a 600-unit-wide drawing, and give an operable figure real
buttons and sliders so it works from the keyboard. If readers can operate it, add its name to
`LIVEF` in `src/engine.js` so its card is badged Interactive.

Three habits keep figures honest. Start an operable figure at the numbers printed on its
card, so the two can be compared. Compute what it shows instead of typing results in, and say
so on the figure when a value is illustrative. Then add a check to `tests/figures.mjs` that
drives the figure and compares its readout with the card. A figure on a technical card has a
wide column: give its outer element the classes `live split`, put the controls in a
`<div class="ctl">`, and draw in a frame 400 units wide.

**A stage.** Add a file in `content/stages/` and list its id under a phase in
`overview.yaml`. Stages and steps are numbered automatically from that order. A sixth phase
would also need the overview's layout in `src/engine.js` redrawn.

## Editing on GitHub

You can change the text without installing anything: open a file in `content/`, use GitHub's
edit button, and commit. GitHub Actions then does three things, visible under the Actions tab:

- **build** validates the content and builds the pages. A YAML slip, a formula that does not
  parse or a reference to a card that does not exist fails here, with a message naming the
  card. Nothing is published and the last good version stays live.
- **deploy** publishes the result, usually within a few minutes.
- **check** opens every card in a browser. If your text no longer fits its card it fails and
  names the card and how much to cut. It does not hold up publishing, so fix it in a
  follow-up edit.

## Pull requests

- The same build and check run on every pull request.
- If you work locally, run `npm run check`, and `npm test` if you changed any card text or figure.
- Never commit the third-party diagrams, or anything from `site/` or `private/`.
