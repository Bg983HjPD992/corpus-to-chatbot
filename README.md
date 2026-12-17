# From corpus to chatbot

A zoomable map of how a large language model is built, from choosing the text it learns from
to shipping a chatbot. It is one self-contained HTML page. Zoomed out, it shows the whole
pipeline on one screen. Zoom in on any part and the same page gives more detail, down to
equations, code and primary sources.

It was made to open a graduate seminar on AI and national security: a non-technical audience
at the top, enough depth underneath that a machine-learning researcher can keep reading.

## Open it

- **[The map](https://bg983hjpd992.github.io/corpus-to-chatbot/)**, live.
- **[The no-links edition](https://bg983hjpd992.github.io/corpus-to-chatbot/no-links.html)**:
  the same map with every outside link turned into plain text, for closed networks.

Each edition is one self-contained file that needs no server and makes no network requests.
To keep a copy that works offline, open either link and save the page from your browser.

## Find your way around

| To do this | Do this |
|---|---|
| Zoom | Scroll, pinch, or click a card |
| Step back out | `Esc`, or the Out button |
| Move between neighbours | Arrow keys |
| Take the guided tour | `Space`, repeatedly |
| Choose how deep the tour and the map go | `1` Brief, `2` Overview, `3` Seminar, `4` Technical |
| Search every card | `C` |
| Read it as one long document | The Outline button |
| See what a dotted word means | Hover over it, or tap it |

The four depths are meant for different rooms. Brief is the one-screen pipeline. Overview adds
the five phases. Seminar is the full non-technical map. Technical adds the cards with
equations, code and paper citations.

## What it covers

| Phase | Stages |
|---|---|
| Data | 1 Collect the corpus · 2 Clean and curate · 3 Tokenize |
| Model design | 4 Design the embedding layer · 5 Design the transformer |
| Training | 6 Pre-train · 7 Scale the run |
| Shaping | 8 Fine-tune into an assistant · 9 Evaluate and red-team |
| Deployment | 10 Run inference · 11 Ship the chatbot |

Under those 11 stages sit 56 steps, about 100 detail cards and 32 technical cards, plus a
history timeline, a list of people and papers, a glossary of 94 terms and two source lists.
Seventeen cards carry figures you can operate, among them gradient descent on a loss surface,
backpropagation through a six-neuron network, a content filter's base rates, and the error
bars on a benchmark lead. Each one runs the arithmetic its card states.

## Change it

All of the text is in `content/`, as plain YAML with one file per stage. To fix a sentence,
edit the file and open a pull request. To see your change:

```
npm install
npm run build        # writes site/index.html and site/no-links.html
```

You do not have to build anything to contribute. Every push to `main` is rebuilt and
republished by GitHub Actions within a few minutes. If an edit breaks the content, the build
fails and the last good version stays live.

`npm run check` validates the content without building. `npm test` opens every card in a
browser and fails if any text no longer fits (run `npx playwright install chromium` once
first). [CONTRIBUTING.md](CONTRIBUTING.md) explains the card format and the conventions the
text follows. `notes/teaching-notes.md` holds discussion prompts for instructors.

Corrections are especially welcome. If a number or a claim is wrong or out of date, open an
issue and say what source shows it.

## Accuracy and how this was made

The text, figures and code were drafted with Anthropic's Claude Fable 5.2 and critiqued and 
edited by Google's Gemini Carbon under the maintainer's direction, in December 2026. Numbers 
and findings were checked against the cited sources at that time, and a card that quotes a 
source links to it. The field moves fast: the cards on current models, chips and export rules 
describe December 2026 and will age.

## Figures from the LLM Architecture Gallery

Four cards in stage 5 describe architecture diagrams by Sebastian Raschka. The diagrams are
not included here. Each card links to his
[LLM Architecture Gallery](https://sebastianraschka.com/llm-architecture-gallery/) and says
in words what its diagram shows. [figures/README.md](figures/README.md) explains how to build
a private copy that embeds them if you have the right to use them. His diagrams of LLMs are 
fantastic and you should subscribe to his work. 

## Publish your own copy

Fork the repository, then in the fork's Settings open Pages and set the source to
"GitHub Actions". The included workflow builds and publishes the map on every push to `main`.

## License

Everything original in this repository, text, figures and code, is dedicated to the public
domain under [CC0 1.0](LICENSE). Use it, change it and teach from it without asking and
without credit. The fonts and math styles embedded in the built page belong to others and
keep their own licenses, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
