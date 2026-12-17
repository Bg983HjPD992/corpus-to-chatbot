# Optional third-party figures

Four cards in stage 5 describe architecture diagrams from Sebastian Raschka's
[LLM Architecture Gallery](https://sebastianraschka.com/llm-architecture-gallery/).
Those diagrams are his work and are not part of this repository. The gallery states no
license for reusing them, so the public build leaves them out: each of the four cards links
to the gallery and describes in words what its diagram shows.

If you have the right to use the diagrams, for example in your own classroom copy, put these
four files in this folder:

| File | Card |
|---|---|
| `gpt-2-xl.webp` | A whole model on one page |
| `gemma-4-31b.webp` | Gemma 4: the same shape, refined |
| `amazon-ergo.webp` | Amazon Ergo: a trillion weights, 5% used |
| `qwen4.webp` | Qwen4: most layers are not attention |

Then run:

```
npm run build:figures
```

The result goes to `private/`, which git ignores, as does everything in this folder except
this file. Do not commit the diagrams or a build that contains them.
