# AI Fingerprint Catalog

Complete detection reference organized by category with severity tiers and thresholds. Load this file before every audit.

---

## Table of Contents

1. Vocabulary Tells
2. Transition and Filler Tells
3. Sentence Structure Tells
4. Paragraph and Architecture Tells
5. Punctuation Tells
6. Tone and Voice Tells
7. Formatting Tells
8. Advanced Structural Tells (from academic research)

---

## 1. Vocabulary Tells

### Tier 1: Signature Vocabulary (Flag Every Instance)

These words show 9x to 150x usage spikes in AI text vs. human baselines. A single instance in casual or professional writing is suspicious.

**Verbs:** delve, delving, harness, unleash, spearhead, underscore, illuminate, elucidate, embark, unravel, reimagine, transcend, showcase (as verb), grapple, intertwine, entwine, garner, espouse, evoke (in non-literary contexts), exacerbate, exemplify, conceptualize, glean, unveil, uncover, champion (as verb)

**Adjectives:** multifaceted, seamless, holistic, meticulous, groundbreaking, transformative, indelible, poignant (in non-literary contexts), bustling, burgeoning, flourishing, granular, impactful, mission-critical, pervasive, thought-provoking, unparalleled, unwavering, whimsical, ever-evolving, state-of-the-art, game-changing

**Nouns:** tapestry (metaphorical), rich tapestry, realm, in the realm of, testament (as in "a testament to"), beacon (metaphorical), myriad (as noun), liminal, kaleidoscope (metaphorical), paradigm, nexus, catalyst (metaphorical), symphony (metaphorical), sentinel, interplay, intricacies, underpinnings, synergy, crucible (metaphorical), enigma, epicenter (metaphorical), linchpin, plethora, treasure trove, paradigm shift, virtuoso (as adjective), foray, hallmark

**Adverbs:** seamlessly, meticulously, intricately, profoundly, indelibly, tirelessly, relentlessly, synergistically, holistically, preemptively

**Formal connectors:** advent, akin, amidst, arduous, hence, herein, heretofore, thereby, therein, thereof, whilst, notwithstanding

### Tier 2: Frequency Vocabulary (Flag When Overused)

These words are legitimate in human writing but AI uses them at 2x to 8x the human rate. Thresholds are per 1,000 words.

| Word/Phrase | Threshold | Notes |
|---|---|---|
| leverage (as verb) | 1 per 1,000 | Humans use "use" or "take advantage of" |
| utilize | 1 per 1,000 | Almost always replaceable with "use" |
| facilitate | 1 per 1,000 | Usually replaceable with "help" or "make possible" |
| foster | 1 per 1,000 | Legitimate in education/parenting contexts |
| optimize | 1 per 1,000 | Legitimate in technical contexts |
| streamline | 1 per 1,000 | Legitimate in process/ops contexts |
| navigate (metaphorical) | 1 per 1,000 | "Navigate challenges" is a tell; "navigate the UI" is fine |
| elevate | 1 per 1,000 | Physical elevation is fine; metaphorical is overused |
| robust | 1 per 1,000 | Legitimate in engineering; vague in business writing |
| comprehensive | 1 per 1,000 | Often filler; sometimes accurate |
| innovative | 1 per 1,000 | Usually replaceable with specifics |
| pivotal | 1 per 1,000 | "Important" or "critical" are usually better |
| crucial | 2 per 1,000 | Humans use this more than AI-only words |
| dynamic | 1 per 1,000 | Legitimate in technical contexts; vague otherwise |
| compelling | 1 per 1,000 | Humans use it, but AI leans on it heavily |
| nuanced | 1 per 1,000 | Ironic: calling something nuanced is rarely nuanced |
| ecosystem | 1 per 1,000 | Legitimate in biology/platform contexts; vague otherwise |
| landscape (metaphorical) | 1 per 1,000 | "The competitive landscape" is overused |
| resonate | 1 per 1,000 | Humans use it but less frequently than AI |
| enhance | 2 per 1,000 | Common enough in human writing but watch for clustering |

### Tier 3: Context Vocabulary

These words are appropriate in some genres and suspicious in others. Flag with a genre note.

| Word | Appropriate In | Suspicious In |
|---|---|---|
| furthermore | Academic, legal, formal reports | Blog posts, newsletters, casual writing |
| moreover | Academic, legal, formal reports | Blog posts, newsletters, casual writing |
| consequently | Academic, technical | Conversational, marketing |
| nevertheless | Academic, editorial | Casual, social media |
| notably | Journalism, academic | Casual, conversational |
| paramount | Legal, formal | Casual, conversational |
| endeavor | Formal proposals, grants | Blog posts, emails |
| scalable | Technical, startup/VC | General audience writing |

---

## 2. Transition and Filler Tells

### Tier 1: Signature Transitions (Flag Every Instance)

**Throat-clearing openers:**
- "In today's digital age"
- "In today's fast-paced world"
- "Now more than ever"
- "In today's ever-evolving world"
- "In the dynamic world of"
- "In a world where"
- "Since the dawn of time"
- "As technology continues to evolve"
- "As we navigate the evolving landscape"

**Pedagogical openers:**
- "Let's delve into"
- "Let's dive deeper"
- "Let's explore the fascinating world of"
- "Let's break this down step by step"
- "Let's unpack this"
- "Sure! Here's"
- "Certainly! I'd be happy to"
- "Great question!"
- "Here's a comprehensive overview"

**Hype phrases:**
- "Exciting possibilities lie ahead"
- "Represents a significant milestone"
- "Paving the way for"
- "Pushing the boundaries"
- "Revolutionizing the way"
- "A game-changer"
- "Redefine the future"
- "Unlocking the power of"
- "Unleashing the potential"
- "Reaching new heights"

**Helpful-bot closers:**
- "I hope this helps!"
- "Let me know if you need anything else!"
- "Feel free to reach out if you have questions!"
- "Don't hesitate to ask if you need more information!"

**Other signature filler:**
- "The ultimate guide"
- "Cannot be overstated"
- "I recently had the pleasure of"
- "I trust this email finds you"

### Tier 2: Frequency Transitions (Flag When Overused)

| Pattern | Threshold per 1,000 words | Notes |
|---|---|---|
| "It's important to note" / "It's worth noting" | 1 per 1,000 | Humans use it occasionally; AI uses it as a verbal tic |
| "It's crucial to understand" | 1 per 1,000 | Usually cuttable without losing meaning |
| "When it comes to [topic]" | 1 per 1,000 | Filler opener; cut and start with the point |
| "At the end of the day" | 1 per 1,000 | Cliche but human-used; becomes a tell through repetition |
| "That being said" | 1 per 1,000 | Human-used but AI leans on it as a pivot |
| "In terms of" | 1 per 1,000 | Usually replaceable with "for" or cutting entirely |
| "Keep in mind" | 1 per 1,000 | Patronizing at high frequency |
| "This matters because" | 1 per 1,000 | Legitimate sometimes; tell when it appears after every point |
| "One of the most important aspects" | 0 per 1,000 | Almost never necessary; just state the important thing |

### Tier 2: Fake-Suspense Transitions

These are human-used patterns that AI overuses to manufacture engagement. Threshold: maximum 1 per piece in casual writing, 0 in professional/technical.

- "Honestly?"
- "Here's the thing"
- "The best part?"
- "Here's the kicker"
- "Here's where it gets interesting"
- "Here's what most people miss"
- "But here's the truth"
- "The truth is"

### Tier 1: Conclusion Phrases (Flag Every Instance)

These mechanical wrap-ups are near-universal AI tells:
- "In conclusion"
- "To wrap up"
- "To summarize"
- "To sum up"
- "In summary"
- "A key takeaway is"
- "The bottom line is"

**Exception:** "Overall" and "Ultimately" are Tier 3. Humans use them more naturally than the others, especially in reviews and assessments.

---

## 3. Sentence Structure Tells

### Tier 1: Signature Structures (Flag Every Instance)

**The Not-But Pivot:**
- "It's not just about X, it's about Y"
- "Not only X, but also Y"
- "The question isn't X. The question is Y"
- "Not because X, but because Y"
- "This isn't just X. It's Y"

This is the single most documented AI sentence-level tell. Flag every instance.

**Self-Posed Questions Answered Immediately:**
- "The best part? It's this."
- "The kicker? It's that."
- "The result? Devastating."
- "The problem? [Statement]."

AI asks questions nobody asked, then answers them for rhetorical effect.

**Anaphora Abuse (3+ repetitions):**
Repeating the same sentence opener three or more times consecutively:
- "They believe X. They believe Y. They believe Z."

A single repeated opener (two instances) can be intentional emphasis. Three or more is almost always AI pattern.

### Tier 2: Frequency Structures

**Present Participle Trailing Clauses.** Threshold: 2 per 1,000 words.
Shallow analysis tacked onto sentence endings:
- "contributing to the region's rich cultural heritage"
- "highlighting its importance"
- "reflecting broader trends"
- "solidifying its position as a leader"

Humans occasionally use these. AI uses them to fake analytical depth. Flag when they exceed threshold or when the trailing clause adds no information the reader couldn't infer.

**False Ranges Using "From X to Y."** Threshold: 1 per 1,000 words.
- "From innovation to implementation to cultural transformation"
Legitimate when describing a real spectrum (small to large, cheap to expensive). Flag when the endpoints aren't on a real scale.

**Hedge-Stacking.** Threshold: 1 per 1,000 words.
Multiple qualifiers in a single sentence:
- "It seems that it might perhaps be possible that..."
One hedge per sentence maximum. Zero is usually better.

**Adverbial Sentence Starters (Consecutive).** Threshold: 0 consecutive pairs.
Never start two consecutive sentences with: "Interestingly," "Importantly," "Notably," "Crucially," "Furthermore," "Moreover," "Additionally," "Consequently."

A single adverbial opener is fine. Two back-to-back is a tell.

### Tier 2: Advanced Structural Patterns

**Elegant Variation (Synonym Cycling).**
A person or thing gets called by a different name each time. "Sarah" becomes "the researcher," then "the Stanford graduate," then "the ambitious scientist."

Threshold: flag when the same entity gets 3+ different labels within a paragraph. Humans repeat names comfortably.

**Copula Restoration.**
Simple "is/are" statements replaced with: "serves as," "stands as," "marks a," "represents."

Threshold: 2 per 1,000 words. Let things just *be* things.

**Definitional Loops.**
Restating a definition in different words, presented as analysis. Three sentences, one idea, zero forward motion.

Flag when two or more consecutive sentences convey the same information with different wording.

**Aspirational Imperatives.**
Statements that sound important but prescribe nothing: "Investing in education is crucial for building a more equitable society and empowering future generations."

Flag when a sentence contains no specific claim, evidence, or actionable content.

**Premature Summarization.**
Restating what was just said before moving to the next point. Flag when a sentence adds nothing the previous sentence didn't already convey.

**Correlation-as-Wisdom.**
Temporal coincidences presented as analysis: "Founded in 1847, the town's establishment coincided with westward expansion, making it a pivotal moment in regional development."

Flag when a correlation is presented without causal explanation.

**Vague Attributions.**
"Has been described as," "widely regarded as," "experts suggest," "many believe."

Threshold: 1 per 1,000 words. Name the source or drop the attribution.

**The "Despite Its... Faces Challenges" Template.**
"Despite its [strengths], [subject] faces challenges including [vague list]." Often followed by future optimism.

Flag every instance. This is a near-certain AI structural tell.

---

## 4. Paragraph and Architecture Tells

### Tier 1: Signature Architecture

**Uniform Paragraph Length.**
If every paragraph in a piece is within 10 to 15 words of the same length, flag it. This is the most visually obvious AI tell. Human paragraphs range from one sentence to eight or nine.

**Rigid Internal Formula.**
Every paragraph follows: topic sentence, two supporting details, wrap-up sentence. Flag when more than half the paragraphs in a piece follow this structure.

**Suspiciously Even Coverage.**
Every subsection or topic gets approximately the same word count. In human writing, writers spend more time on what matters most and skim what doesn't.

**The "Both Sides" Balance Default.**
Every perspective presented without commitment. "Some argue X. Others contend Y. Both have merit." Flag every instance where the writer presents opposing views and then refuses to take a position.

### Tier 2: Frequency Architecture

**Rule of Three Overuse.** Threshold: 2 tricolons per 1,000 words.
A single tricolon is an effective rhetorical device. Humans use it. But AI uses it at 2x to 5x the human rate. Flag when tricolons appear in clusters or more than twice per 1,000 words.

**Front-Loaded Exposition.** Threshold: flag when the first paragraph contains more than 40% of the piece's total context-setting.
AI tends to explain everything upfront. Humans distribute context as needed.

**One-Point Dilution.** Flag when more than 3 consecutive paragraphs restate the same core argument in different words without adding new information.

### Tier 2: Burstiness Assessment

This is a holistic check, not a per-instance flag.

**What to measure:** Sentence length variation across the piece. Calculate or estimate the range.

- **Human baseline:** Sentence lengths typically range from 5 to 35+ words with high variance. Standard deviation of 8 to 15 words is normal.
- **AI baseline:** Sentence lengths cluster between 15 and 22 words with low variance. Standard deviation under 5 is a tell.

**How to assess:** Read three consecutive paragraphs. If every sentence feels like it takes roughly the same breath to read, burstiness is flat. Flag it.

**Reporting:** Note as "Burstiness: flat / moderate / natural" in the structural assessment section. Flat burstiness combined with other tells is a strong compound signal.

---

## 5. Punctuation Tells

### Tier 1: Signature Punctuation

**Em Dash Overuse.**
Threshold: 2 per 1,000 words in casual writing, 3 per 1,000 in formal.

Em dashes are the most discussed AI punctuation tell. GPT-4o uses roughly 10x more em dashes than GPT-3.5, which already used far more than most human writers. Correctly formatted em dashes (no spaces) are hard to type on keyboards. Their frequent, correct usage is itself a tell.

**Context exception:** Writers who demonstrably use em dashes as a stylistic signature (and Sage is one of them per his preferences, which say to avoid them) get a pass on low-frequency usage. But 5+ in a 1,000-word piece is a tell for anyone.

### Tier 2: Frequency Punctuation

| Pattern | Threshold | Notes |
|---|---|---|
| Semicolons | 2 per 1,000 in casual; 4 per 1,000 in formal | AI underuses these, but when it does use them, it clusters them |
| Oxford commas (serial commas) | Note pattern | Not inherently AI, but uniform Oxford comma usage when the writer doesn't normally use them is a tell |
| Ellipsis (single Unicode character) | Flag every instance | The single-character ellipsis (...) vs. three periods (...) is a formatting tell. Most humans type three periods. AI outputs the Unicode character |
| Exclamation marks | 3+ per 500 words | AI uses these for false enthusiasm, especially in casual/marketing writing |

### Tier 3: Context Punctuation

**Semicolons in casual writing.** Flag with note. Semicolons are natural in academic and legal writing. In blog posts or newsletters, they signal either AI or a writer trying to sound formal.

**Perfectly consistent punctuation style.** Note when every comma, period, and dash follows identical formatting rules throughout. Human writers have micro-inconsistencies. AI doesn't.

---

## 6. Tone and Voice Tells

### Tier 1: Signature Tone Patterns

**Relentless Positivity.**
Flag when a piece discusses a topic with challenges or trade-offs but never acknowledges any negatives. AI defaults to encouraging, optimistic framing even when the subject doesn't warrant it.

**Emotional Flatness.**
Flag when a piece covers multiple topics or shifts in subject matter but maintains the exact same emotional register throughout. Human writing shifts tone with content.

**Corporate Register on Casual Topics.**
Flag when formal business language appears in contexts that call for conversational writing. "We are pleased to announce" in a blog post. "This initiative will drive value" in a personal newsletter.

### Tier 2: Frequency Tone Patterns

**False Balance.** Threshold: flag when it happens more than once per piece.
Compulsive both-sidesism where every claim is immediately softened with a counterpoint, especially when the counterpoint is weak or pro-forma.

**Fake Enthusiasm.** Threshold: 2 per 1,000 words.
Words and phrases that manufacture excitement: "exciting," "incredible," "amazing," "fantastic," "wonderful," "thrilled." Humans use these, but AI clusters them.

**Over-Hedging.** Threshold: 3 per 1,000 words.
"Perhaps," "possibly," "it could be argued," "one might say," "to some extent." A few hedges are honest. Persistent hedging is AI covering its bets.

### Tier 3: Context Tone

**Elevated Register for Simple Ideas.**
Using complex vocabulary or sentence structure to express a straightforward concept. Flag with a note when the complexity of the language significantly exceeds the complexity of the idea.

**Overly Poetic Metaphors.**
Metaphors that sound literary but don't clarify anything. "The symphony of data orchestrating a new dawn of understanding." Flag in non-literary contexts.

---

## 7. Formatting Tells

### Tier 1: Signature Formatting

**Bold-First Bullet Points.**
Every bullet starts with a bolded phrase followed by a colon or dash, then explanation. This is a deeply embedded AI formatting habit. Flag every instance in prose contexts. Exception: glossaries, definition lists, and documentation where this format is standard.

**Emoji Decoration on Structural Elements.**
Emoji before headers, bullet points, or section breaks in professional or semi-professional writing. Flag every instance unless the genre is social media or the writer uses emojis as a documented style choice.

**Unicode Special Characters.**
Arrows, check marks, decorative characters that can't be easily typed on a standard keyboard. Flag when they appear as structural elements rather than content.

### Tier 2: Frequency Formatting

**Excessive Headers and Subheadings.** Threshold: more than 1 header per 200 words in a piece under 2,000 words.
AI over-structures content with headers. Human writers of short pieces often write continuous prose.

**Erratic Bolding.** Threshold: more than 3 bolded terms per 500 words (excluding headers).
Random bolding of words for "readability." Deeply embedded from SEO training data.

**Markdown Bleeding into Plain Text.**
Asterisks for emphasis, hash marks for headers, or bracket-link syntax appearing in text intended for non-Markdown environments. Flag every instance.

---

## 8. Compound Signals

Individual tells can be ambiguous. Combinations are much stronger signals. Flag these compound patterns specifically:

**The Full Stack:** Uniform paragraph length + tricolon overuse + formal connectors + em dash clustering. When all four appear together, the text is almost certainly AI-generated with minimal editing.

**The Clean Bot:** Perfectly consistent punctuation + no contractions + pedagogical openers + helpful-bot closer. Common in AI writing that hasn't been humanized at all.

**The Polished Bot:** Tier 1 vocabulary is absent (someone stripped the obvious words) but sentence structures, paragraph architecture, and burstiness are all still AI-patterned. This is what partially humanized AI text looks like. The vocabulary is clean but the skeleton is still mechanical.

**The Enthusiast:** Fake-suspense transitions + hype phrases + relentless positivity + exclamation clustering. Common in AI-generated marketing and social media content.

**The Academic Bot:** Formal connectors + hedge-stacking + vague attributions + the "Despite Its... Faces Challenges" template. Common in AI-generated summaries, research overviews, and Wikipedia-style content.

---

## Quick Reference: What Survives Basic Humanization

When text has been through a humanization pass (including super-sage), these patterns most commonly survive:

1. **Burstiness flatness.** Sentence length variation is the hardest pattern to fix because it requires restructuring, not word replacement.
2. **Paragraph uniformity.** Writers fix word choice but leave paragraph lengths untouched.
3. **Structural tells.** The Not-But Pivot, self-posed questions, and anaphora abuse often survive because they feel like "good writing" to the person reviewing.
4. **Copula restoration artifacts.** "Serves as" and "stands as" are easy to miss.
5. **Premature summarization.** Hard to spot because it feels like thoroughness.
6. **Even coverage.** Subsection balance rarely gets adjusted in a humanization pass.

Pay extra attention to these in post-rewrite verification audits.

---

Last updated: April 2026
