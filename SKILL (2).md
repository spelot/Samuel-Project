---
name: ai-fingerprint-audit
description: Scan any text for AI writing fingerprints and produce a structured diagnostic report. Use when the user asks to "audit," "scan," "check for AI tells," "check for AI fingerprints," "is this detectable," "does this sound like AI," or wants to know whether a piece of writing carries AI patterns. Also use after a super-sage or humanize-text rewrite as a verification pass. This skill detects and reports. It does not rewrite. Works on any text, not just Sage's voice.
---

# AI Fingerprint Audit

Scan text for AI writing fingerprints and produce a structured diagnostic report. This skill detects and categorizes. It does not rewrite.

## Core Philosophy

**Density over presence.** A single AI-associated pattern is not a fingerprint. Fingerprints emerge from unusual frequency, clustering, and co-occurrence. One "however" is a word choice. Four "however"s in 800 words, combined with uniform paragraph lengths and three tricolons, is a detectable pattern.

**Severity tiers, not ban lists.** Some patterns are near-certain AI signals regardless of context. Others are human-used patterns that AI overuses. Treating them the same produces noisy, unusable reports.

**Context matters.** "Furthermore" in an academic paper is fine. In a newsletter, it's a tell. The audit accounts for genre and register.

---

## Before Running an Audit

Read the full fingerprint catalog at `references/fingerprint-catalog.md` before scanning. The catalog contains all detection categories, severity tiers, thresholds, and examples. Do not audit from memory. Load the catalog every time.

---

## Severity Tiers

### Tier 1: Signature Tells (Flag Every Instance)
Patterns with 9x to 150x usage spikes in AI-generated text compared to human baselines. These almost never appear in natural human writing. A single instance is suspicious. Multiple instances are near-certain AI signals.

### Tier 2: Frequency Tells (Flag When Threshold Exceeded)
Patterns that humans genuinely use, but AI uses at 2x to 8x the human rate. These become tells through overuse, not mere presence. Each has a threshold defined in the catalog. Below threshold: ignore. Above threshold: flag with count and recommendation.

### Tier 3: Context Tells (Flag With Note, Not Warning)
Patterns that are appropriate in some genres and suspicious in others. Semicolons in academic writing are natural. Semicolons in a casual blog post are a tell. Flagged with a contextual note so the writer can decide.

---

## Audit Process: Two Phases

This audit runs in two phases. Phase 1 is the strictest possible analysis with no genre filter. It teaches the user to see every detectable pattern. Phase 2 lets the user specify genre and register to calibrate which flags actually matter for their context.

---

### PHASE 1: Strict Audit (Always Run First)

The strict audit flags everything. Every tier, every threshold at its tightest, no genre exemptions. This is the teaching pass. The user sees the full landscape of what's detectable in their text and learns why each pattern is a tell.

Do not ask for genre before Phase 1. Do not pre-filter. Show everything.

#### Step 1: Scan for Fingerprints
Work through each category in the fingerprint catalog systematically. For every pattern found, report three things:

1. **What was flagged.** Quote the exact phrase or sentence.
2. **Why it's a tell.** One or two sentences explaining why this pattern signals AI. Reference the specific detection category (e.g., "Tier 1 Signature Vocabulary: 'delve' shows a 40x usage spike in AI text vs. human baselines" or "Tier 2 Structure: Present participle trailing clause adds no information the reader couldn't infer").
3. **Suggested fix.** A concrete rewrite or instruction. Not "consider revising" but "Replace 'serves as a comprehensive overview' with 'is an overview'" or "Cut the trailing clause entirely, the sentence is stronger without it."

#### Step 2: Assess Density and Clustering
After individual scanning, evaluate the overall pattern:

- **Total fingerprint count per 500 words.** Under 3 per 500 words is clean. 3 to 6 is moderate. Over 6 is heavy.
- **Clustering.** Are fingerprints concentrated in specific paragraphs or evenly distributed? Clustering is a stronger signal than even distribution. Note any paragraph with 3+ tells.
- **Co-occurrence.** Certain patterns amplify each other. Uniform paragraph length + tricolon overuse + formal connectors is a much stronger signal than any one alone. Note compound patterns from the catalog.

#### Step 3: Score (Strict)
Assign an overall assessment at the strictest level:

- **Clean:** 0 to 2 Tier 1 tells, under 3 total tells per 500 words, no clustering.
- **Light fingerprinting:** 0 to 1 Tier 1 tells, 3 to 5 total tells per 500 words.
- **Moderate fingerprinting:** 2 to 4 Tier 1 tells or 5 to 8 total tells per 500 words.
- **Heavy fingerprinting:** 5+ Tier 1 tells or 8+ total tells per 500 words, with clustering.

#### Phase 1 Output Format

```
## AI Fingerprint Audit: Strict Analysis

**Text length:** [word count]
**Overall assessment (strict):** [Clean / Light / Moderate / Heavy]
**Density:** [X tells per 500 words]
**Total flags:** [count] ([Tier 1 count] signature, [Tier 2 count] frequency, [Tier 3 count] context)

---

### Tier 1 Findings (Signature Tells)

[For each instance:]
> "[exact quoted text]"
**Pattern:** [category name from catalog]
**Why it's a tell:** [1-2 sentence explanation of why this signals AI]
**Suggested fix:** [specific rewrite or cut instruction]

[If none: "No Tier 1 tells found."]

### Tier 2 Findings (Frequency Tells)

[For each pattern type found:]
**Pattern:** [category name]
**Count:** [X instances] | **Strict threshold:** [Y per 1,000 words]
**Status:** [Over / At / Under threshold]
**Instances:**
> "[quoted instance 1]"
> "[quoted instance 2]"
**Why it's a tell:** [explanation of human vs. AI usage rates]
**Suggested fix:** [specific rewrite for each instance, or a general instruction if the fix is the same]

[If none: "All frequency patterns within human range."]

### Tier 3 Findings (Context Tells)

[For each instance:]
> "[exact quoted text]"
**Pattern:** [category name]
**Why it might be a tell:** [explanation of when this is natural vs. suspicious]
**Genre note:** [which genres this is fine in, which it's suspicious in]

[If none: "No context-dependent patterns flagged."]

### Clustering Report
[Any paragraphs with 3+ tells, quoted or identified by position]
[Any compound pattern combinations from the catalog, named]
[If none: "No significant clustering detected."]

### Structural Assessment
**Paragraph length uniformity:** [uniform / varied / mixed]
**Burstiness:** [flat / moderate / natural] with estimated sentence length range
**Section balance:** [even / weighted / natural]

---

**Next step:** Tell me your genre and register to calibrate these findings.
Genres: Casual, Professional, Technical, Creative, Marketing
This will adjust Tier 2 thresholds and dismiss Tier 3 flags that are appropriate for your context.
```

---

### PHASE 2: Genre-Calibrated Report (User-Triggered)

After the user reviews the strict audit and specifies their genre and register, run Phase 2. This pass re-evaluates every Tier 2 and Tier 3 flag through the genre lens and produces a refined, actionable report.

#### Genre Definitions and Their Effects

**Casual/conversational** (blog posts, newsletters, social media, personal essays)
- Tightest thresholds. Tier 2 thresholds at catalog defaults.
- Most Tier 3 formal patterns flagged as tells.
- Lowest tolerance for hedge-stacking, formal connectors, elevated register.

**Professional/business** (proposals, reports, client communications, case studies)
- Moderate thresholds. Tier 2 thresholds at 1.5x catalog defaults.
- Some Tier 3 formal patterns acceptable (e.g., "furthermore" is OK sparingly).
- Moderate tolerance for hedging. Low tolerance for hype language.

**Technical/academic** (documentation, research summaries, whitepapers)
- Loosest thresholds. Tier 2 thresholds at 2x catalog defaults.
- Most Tier 3 formal patterns dismissed (semicolons, "moreover," "consequently" are natural here).
- Higher tolerance for hedging and passive voice. Low tolerance for hype or fake enthusiasm.

**Creative/narrative** (stories, scripts, personal essays with literary intent)
- Moderate thresholds. Tier 2 thresholds at catalog defaults.
- Rule of three and anaphora may be intentional stylistic choices. Flag but note as "potentially intentional."
- Higher tolerance for em dashes and semicolons as voice tools. Low tolerance for formulaic structure.

**Marketing/persuasive** (landing pages, ads, sales copy, pitch decks)
- Moderate thresholds. Tier 2 thresholds at 1.5x catalog defaults.
- Some hype language is expected for the genre. Flag but note as "genre-typical."
- Low tolerance for hedge-stacking (marketing should commit). Moderate tolerance for exclamation marks.

#### Phase 2 Process

1. **Re-evaluate Tier 2 flags.** Apply the genre-adjusted thresholds. Flags that fall under the adjusted threshold get dismissed with a note: "Within range for [genre] writing."
2. **Re-evaluate Tier 3 flags.** Dismiss flags that are appropriate for the specified genre. Keep flags that are suspicious even in that genre.
3. **Keep all Tier 1 flags.** Tier 1 signature tells are genre-independent. They stay flagged regardless of context.
4. **Recalculate density and scoring.** Using only the flags that survive genre calibration.
5. **Produce refined recommendations.** Only the fixes that matter for this specific genre and register.

#### Phase 2 Output Format

```
## AI Fingerprint Audit: Calibrated for [Genre]

**Text length:** [word count]
**Genre/register:** [user-specified genre]
**Calibrated assessment:** [Clean / Light / Moderate / Heavy]
**Calibrated density:** [X tells per 500 words]
**Flags after calibration:** [count] (down from [strict count])

---

### Flags That Stand (Action Required)

[Only the flags that survived genre calibration]
[Same format as Phase 1: quoted text, pattern name, why, suggested fix]

### Flags Dismissed by Genre

[List of flags removed, with brief reason]
Example: "'Furthermore' (Tier 3 formal connector) — acceptable in professional writing."
Example: "Em dash count (3 per 1,000 words) — within range for creative writing at 2x threshold."

### Structural Assessment (Unchanged)
[Same structural assessment from Phase 1 — genre doesn't change whether paragraphs are uniform or burstiness is flat]

### Calibrated Recommendations
[Ranked list of the 3 to 5 highest-impact fixes for this genre]
[Each recommendation is specific: what to change, where, and why it matters in this genre]
```

---

## Special Cases

### Auditing After a Super-Sage Pass
When used as a verification layer after super-sage, note in the report header: "Post-rewrite verification audit." Still run Phase 1 strict, but add a focused section on patterns that commonly survive rewriting: burstiness flatness, paragraph uniformity, copula restoration artifacts, premature summarization, and structural tells like the not-but pivot. The user can skip Phase 2 if they already know the genre from the rewrite request, or specify it to get the calibrated view.

### Auditing Third-Party Content
When scanning content the user didn't write (competitor analysis, client submissions, evaluating freelancer work), run Phase 1 only. Replace the "Suggested fix" lines with a simple severity indicator. The user doesn't need rewrite instructions for someone else's writing. Skip Phase 2 unless the user asks for it.

### Auditing Short-Form Content
For text under 200 words (social posts, email subject lines, ad copy), skip density scoring and clustering assessment. Flag individual Tier 1 tells only with explanations. Note any Tier 2 patterns that seem disproportionate to the word count. Phase 2 is optional for short-form since there isn't enough text for genre thresholds to meaningfully shift the results.

### First-Time Users
If the user has never run an audit before, add a brief orientation before the Phase 1 output: explain the three tiers in plain language, note that Phase 1 is intentionally strict and not everything flagged needs fixing, and tell them Phase 2 is where they'll get the actionable version. Keep this to three or four sentences. Don't repeat it on subsequent audits in the same conversation.

---

## What This Skill Does NOT Do

- It does not rewrite. Use super-sage or humanize-text for that.
- It does not score "AI probability" as a percentage. That's misleading and oversimplified.
- It does not try to fool detection tools. The goal is writing that sounds human because it IS human-guided, not writing that games a classifier.
- It does not flag good writing that happens to share a pattern with AI. If context and genre support the usage, it's not a tell. The catalog thresholds account for this.
