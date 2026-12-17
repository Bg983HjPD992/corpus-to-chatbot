# Teaching notes: From corpus to chatbot

Parked material for a future instructor's edition. Everything here was taken off the student-facing map in the December 2026 revision so that the map stands alone. Each item says where it came from. The cards now carry a plain statement in place of the question.

## Discussion prompts, in map order

**Step 1.2, Acquire it. Card: Who owns the training data?**
If a model is trained on your agency's public reports, on your own writing, or on an adversary's propaganda, who has a say in that? Who should?

**Step 2.3, Filter for quality and safety. Card: Every filter is a policy choice**
Should a model built for intelligence analysis be trained on extremist forums? Removing them makes it safer for the public and blinder for the analyst.
*Pairs with the new card "Should the corpus include harmful text?", which sets out both positions and three studies.*

**Step 4.4, Admit images and sound. Card: Every sensor becomes an input channel**
If a model reads whatever appears in an image, who controls what your model reads when it is pointed at an adversary's broadcast, website or signage?

**Step 6.1, Set the objective. Card: Does prediction produce understanding?**
How far the pressure to predict goes toward real understanding is the central argument about these systems, and a good use of seminar time.
*The card now lays out the bet made by the large laboratories, LeCun's objection, and three pieces of evidence (Othello, taxi routes, Bender and Koller). A workable seminar question: which of the three findings would you weight most, and what result would change your mind?*

**Step 7.4, Size model and data together. Card: Predictable returns, uncertain abilities**
If capability can be bought with compute along a predictable curve, what does that imply about who can compete, and about how much warning anyone gets?

**Step 8.3, Train on preferences. Card: You get what you reward**
A staff officer who learns that the commander rewards confident briefings will brief confidently. What does a model learn from millions of approving clicks?

**Step 9.4, Test for dangerous capability. Card: Can a model be made to forget?**
If dangerous knowledge cannot be reliably removed from a model, which remaining controls matter most: what goes into training, who receives the weights, or what the deployed system will answer?

**Step 11.4, Add tools and agents. Card: How much to delegate**
Which decisions in your organization could an agent take alone? Which need a person to approve? Which should it never touch? Who is accountable when it errs?

**Step 11.5, Add guardrails. Card: Running on a closed network**
A closed network protects a model from outside influence after delivery. What does it not protect against? Consider the training data, the supply chain for the weights, and the documents the model is given to read.

**Background. Card: Four shifts since 2020**
Much of this history was published in the open and then scaled by firms with large computing budgets. What would change, for a government or a competitor, if the next shift were not published?

## Figures that can carry a discussion

These are on the map now and can be driven live from the front of the room.

- **Step 4.1, Training sorts the embedding table.** Press Train and ask what pulled the words together, given that nobody labeled them.
- **Step 6.2, A prediction sharpens as loss falls.** Ask why the loss stops falling above zero.
- **Step 6.3, One round of learning.** Step through the four phases and ask which weights changed most, and why.
- **Step 6.4, Gradient descent on two weights.** Set the learning rate to 0.03, then 0.28, then 0.34, and have the room predict each result before pressing Run.
- **Step 2.3, technical card, 2,000 documents through a filter.** Before showing it, ask what share of the removed documents a 95%-accurate filter gets right. Then raise the share of unwanted documents and ask why the answer changes.
- **Step 7.4, technical card, Compute over a model’s life.** Ask at what level of use the smaller model’s longer training run has paid for itself, then slide to find it.
- **Step 9.1, technical card, Is model A’s lead real?** Ask how many questions a test needs before a two-point lead means anything. Then switch to question-by-question comparison.
- **Step 10.1, Work done for each new token.** Step through once with the cache on and once with it off, and ask why the first token costs the same either way.
- **Step 11.4, Chance of finishing every step without an error.** Have the room guess the clean-run rate for 95% over 20 steps before moving the slider.

## Exercises taken off the cards

- **Step 3.2, The vocabulary remembers its corpus.** The card used to suggest pasting a sentence and its translation into a public tokenizer demo and comparing the counts. The figure now shows that comparison. The exercise still works as a two-minute activity where an outside connection is available, and `tools/token-counts.mjs` runs it offline for any language in the Universal Declaration of Human Rights.
