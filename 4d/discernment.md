# Discernment: how to judge AI output (research, 2026-10-22)

This is the evidence behind the Discernment step of `/4d`. Sources are listed at the end. Claims that come only from
blog posts are marked **(blog, unverified)**.

## 1. What the framework says
- Anthropic's AI Fluency framework (Dakan, Feller and Anthropic, CC BY-NC-SA 4.0) defines Discernment as
  "accurately assessing the usefulness of AI outputs and behaviors".
- It has three kinds, which mirror the three kinds of Description:
  - **Product discernment:** is the output accurate, appropriate, coherent and relevant?
  - **Process discernment:** how did the AI get there? Look for logical errors, lapses in attention, and steps it
    should not have taken.
  - **Performance discernment:** did the AI behave and communicate in the way the task needed?
- Description and Discernment form a loop. What you find when judging feeds the next description.
- The user's own definition of Description ("goal, process and performance") matches the framework's product, process
  and performance description.

## 2. Success criteria come first
Anthropic's docs ("Define success criteria and build evaluations") say criteria should be:
- **specific, measurable and achievable;**
- **based on something:** benchmarks, earlier experiments, or expert knowledge;
- **quantified** wherever possible, safety included (for example "fewer than 0.1% of 10,000 outputs flagged").

Replace a vague goal with a testable statement: not "correct", but "states the right number of leave days"
(blog guidance; the same idea).

## 3. Types of grader, best first (Anthropic docs)
1. **Code-based grading** (exact or string match, tests, sums): the fastest and most reliable; misses nuance.
2. **LLM-based grading:** fast and scalable for complex judgements. Test that it is reliable before relying on it, and
   grade with a different model from the one that produced the output.
3. **Human grading:** the most flexible and the highest quality, but slow and expensive; use it where it is really
   needed.

Anthropic's post on evals for agents adds two points:
- **A good task:** one where two domain experts would independently give the same pass or fail.
- **Mix grader types.** Vague rubrics make model-based judgements inconsistent.

## 4. Golden sets
- **Cover behaviours, not volume.** About 60 cases, each testing a distinct behaviour, beat a large random synthetic
  set **(blog, unverified figure)**.
- **Where cases come from:** real questions with personal data removed, questions from experts, and known failures or
  bug reports.
- **Get the cases signed off.** Experts check each case and its expected answer, and record why that answer is right.
- **Version the set and keep it stable.** Change it only through a review.
- **Track several dimensions, not one score.** One reported case: a prompt change reduced hallucinations, but
  completeness fell 34%, unnoticed for 11 days **(blog, unverified)**.

## 5. LLM-as-judge: known biases and fixes
**Biases** (surveys: arXiv 2411.15594, 2412.05579):
- **Position bias:** prefers the first or the last answer. It is strongest in pairwise comparison.
- **Verbosity bias:** prefers the longer answer.
- **Self-preference:** prefers outputs from itself or its own model family. arXiv 2410.21819 found it significant in
  GPT-4, and linked it to text with lower perplexity (text that is more familiar to the judge).
- **Others:** authority, bandwagon and diversity bias (catalogues list 12 or more).
- **Contested:** one systematic study (arXiv 2406.07791) finds position bias is driven by the quality gap between
  answers, that verbosity and self-preference may be forms of it, and that a consistent judge is not always a fair one.

**Fixes:**
- Judge each pair twice with the order swapped, and count only verdicts that agree.
- Control for length.
- Use a judge from a different model family.
- Check the judge against 20–100 human labels across the range of scores before relying on it, using the same rubric
  for both **(blog guidance)**.
- Put cheap deterministic checks ahead of the judge.

## 6. Sampling and reproducibility
- **pass@k** (Chen et al. 2021, the Codex paper): generate n ≥ k samples, count the c correct ones, and use
  pass@k = 1 − C(n−c, k) / C(n, k), averaged over problems. This is unbiased.
- Running only k samples is high-variance. Plugging p̂ into 1 − (1 − p̂)^k under-estimates.
- **Common practice:** n ≥ 2k, and report standard errors.
- **Reproducibility:** fix the model version, prompt and settings, and record them. Rerun a sample to measure the
  spread before trusting a single run. Report a range, not one number.

## 7. Applied to unimeter (money figures)
- **Ground truth is the provider's cost API.** The invoice is not used, because it differs by tax, credits and FX.
- **Code-based checks:**
  - parts sum exactly to totals (runs → tenants → bill);
  - Decimal maths throughout;
  - currencies never added together;
  - golden fixtures with known Decimal results;
  - strict response-shape checks per bill source.
- **The measure:** residual (bill minus explained), per provider and day, against a threshold; coverage of the input;
  the share of usage that is unpriced or unmapped.
- **Reproducibility:** the same input gives the same output. Prices carry their source and checked date. Bill caches
  are kept per day.
- **If the what-if chat is built:**
  - a golden question set, with the expected tool call and the expected number;
  - pass@k over tool selection, for the on-prem model;
  - a judge only for wording, never for figures.

## Sources
- Anthropic, AI Fluency framework PDF: https://www-cdn.anthropic.com/b383cf6baddbfc72fdf8b0ed533a518e2872d531.pdf
- Anthropic, AI Fluency: Discernment: https://www.anthropic.com/ai-fluency/discernment
- Anthropic, AI Fluency: the description and discernment loop: https://www.anthropic.com/ai-fluency/description-discernment-loop
- Anthropic docs, Define success criteria and build evaluations: https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
- Anthropic docs, Define your success criteria: https://docs.claude.com/en/docs/test-and-evaluate/define-success
- Anthropic Engineering, Demystifying evals for AI agents: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
- A Survey on LLM-as-a-Judge: https://arxiv.org/pdf/2411.15594
- LLMs-as-Judges, a comprehensive survey: https://arxiv.org/pdf/2412.05579
- Self-Preference Bias in LLM-as-a-Judge: https://arxiv.org/pdf/2410.21819
- Position bias study: https://arxiv.org/pdf/2406.07791v5
- Chen et al. 2021, Evaluating LLMs Trained on Code (pass@k): https://arxiv.org/pdf/2107.03374
- Large Language Monkeys power laws (pass@k bias): https://arxiv.org/pdf/2502.17578
- Blog guidance, not peer reviewed: https://qaskills.sh/blog/golden-dataset-llm-evaluation-guide ;
  https://futureagi.com/blog/llm-evaluation-best-practices-checklist-2026/ ; https://grepture.com/blog/llm-as-a-judge-bias
