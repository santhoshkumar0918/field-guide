# Pedagogical Specification: The 5-Beat Lesson Rhythm

Every Field Guide lesson follows a structured **5-Beat Lesson Rhythm** inspired by Distill.pub interactive essays and Stripe Press technical monographs, calibrated to the learner's selected depth without ever duplicating full lesson rewrites inside the UI.

---

## 1. Plan + Intake Flow & 4-Persona Adaptation Matrix

Before building a new studio, first display the concise **Proposed Lesson Outline + verified output path**, then collect preferences (never more than 3 questions total; skip immediately if the user passed `Build now.`, `skip plan`, or `default`):

- **Native Interactive Selection UI (Preferred when host supports it):** If the host exposes a structured multiple-choice / user-input tool (such as `AskUserQuestion` or an equivalent native picker), present these 3 questions (in one multi-question picker if supported, or sequentially) with the recommended default **first**:
  1. **Depth:**
     - `Builder (Recommended — Default)` — Mental maps, real code, interactive labs.
     - `First-Principles` — Everyday analogies, tiny hand-worked examples, full glossary.
     - `Senior / Paper-Speed` — Architecture, invariants, deltas, "spot the bug" checks.
  2. **Theme:**
     - `Editorial Paper (Recommended — Default)` — Warm `#FAF9F6` paper, serif prose.
     - `Dark Lab` — `#0B0F17` dark canvas, crisp contrast.
     - `Compact Reference` — Dense white layout, sans-first scanning.
  3. **Action:**
     - `Build now with this outline (Recommended)`
     - `Adjust focus or lesson list first` *(let the user add a short note like "I know Rust, skip Python basics")*
- **Text-Only Host Fallback:** When no interactive selection tool is available, output one single compact numbered card (`reply go for defaults, or e.g. 1B`) instead of 3 separate back-and-forth text messages:
  ```text
  Before I build — reply `go` for defaults (`2A`), or pick e.g. `1B`:
  1. Depth: `1` First-Principles · `2` Builder (default) · `3` Senior / Paper-Speed
  2. Theme: `A` Editorial Paper (default) · `B` Dark Lab · `C` Compact Reference
  3. Optional focus: (e.g., "I know Rust, skip Python basics" or "prep me for my first PR")
  ```

Keep **one crisp primary prose track** adapted to the chosen persona, using collapsed `<details>` blocks (`Go Deeper` or `Need a Refresher?`) for optional side-ramps—never generate 3 full parallel rewrites of every paragraph.

| Persona / Depth | Opening & Prose | Mental Map & Glossary | Toy Labs & `CodeLens` | Socratic Checkpoints |
| :--- | :--- | :--- | :--- | :--- |
| **Level 1 — Beginner / Student** | Plain-English analogies first; expandable *"Need a Refresher?"* `<details>` callouts | Concrete 3-item hand-worked examples; full 30–35 term glossary | Gentle step-by-step sliders + 1 "Break It" failure lab; explain idioms line-by-line | Gentle slow-reveal hints (3 levels) before answer |
| **Level 2 — Cross-Domain Builder *(Default)*** | Standard 5-beat rhythm; problem → mechanism → trade-off | Side-by-side mental map tables linking to the user's known stack; 25–35 glossary terms | Exact toy numbers, 2–3 interactive labs (incl. 1 "Break It"), verbatim `CodeLens` | Attempt-first prediction + 2–3 hints + devil's advocate |
| **Level 3 — Senior Engineer (Repo / PR)** | Lead with Mermaid architecture + key invariants (*"what breaks if I touch this?"*); long prose inside collapsed `<details>` | Component/state boundary maps; concise domain glossary | Exact `file:line` references, invariant stress-tester + "Break It" regression lab | *"Spot the bug"* or concurrency/invariant failure checks |
| **Level 3 — Domain Expert / Researcher (Paper / Spec)** | Delta-only framing: *Prior Art → Delta → Math/Proof → Open Assumptions*; skip basic intuition | Notation mapping & dependency graphs; sparse glossary (paper-specific notation only) | Interactive parameter/bound/ablation labs + "Break It" assumption violation | Edge-case assumption checks (*"Which bound breaks if X is removed?"*) |

---

## 2. PR / Diff Monograph Mode (1–2 Lessons)

When explaining a Pull Request or commit range (`gh pr view` / `gh pr diff` or `git diff` / `git show`), build a focused **1–2 lesson monograph**:
1. **Before vs. After:** Concrete behavioral difference with a side-by-side Mermaid or state summary.
2. **Why This Change Exists:** The bug, bottleneck, or product requirement motivating the diff.
3. **Invariants Protected:** Exact `file:line` checks in `CodeLens` enforcing the new guarantees.
4. **Interactive Diff / Failure-Mode Lab:** Toggle the old behavior vs. new behavior (or inject the regression the PR fixed) and watch the failure appear in vermilion and recover in emerald.
5. **"Spot the Regression" Check:** Attempt-first Socratic checkpoint testing whether the learner understands what breaks if a guard is removed.

---

## 3. Core Teaching Principles

1. **Intuition Before Formalism (Levels 1–2) / Delta First (Level 3 Paper):** Match pacing to the selected depth.
2. **Concrete Before Abstract:** Show a 3-node or 4-element trace before stating general invariants.
3. **Active Manipulation Over Passive Reading:** Build interactive Toy Labs instead of multi-paragraph trade-off prose.
4. **Non-Gated Navigation (Hard Rule):** **Never lock later lessons behind Socratic quizzes.** Every lesson must remain freely navigable from the sidebar and overview, and learners must be able to mark any lesson complete directly.
5. **Inline Concept Anchoring:** Wrap first occurrences of domain terms per major section with `<Term id="..." />`.

---

## 4. The 5-Beat Lesson Rhythm

### Beat 1 — Intuition Hook & Deep Theory
- **Hook (2–3 crisp paragraphs):** Open with a tangible failure scenario or delta tension.
- **Core Mechanics:** Explain the mechanism step-by-step in `max-w-[72ch]` (or `max-w-[82ch]` in `compact`).
- **Optional `<details>` Blocks:** Put derivations, wire layouts, or prerequisites inside `Go Deeper` / `Need a Refresher?`.

### Beat 2 — Mental Map & Diagrams
- **Analogy Bridge:** Map onto a familiar mental model (or the user's known stack from intake/profile) and explicitly state **where the analogy breaks**.
- **1–2 Strict-Mode Mermaid Diagrams:** Use `<MermaidDiagram />` (`securityLevel: "strict"`) with a 1-sentence invariant caption and `CopyPromptButton`.

### Beat 3 — Interactive Toy Labs (2–3 per Lesson, Including Mandatory "Break It" Lab)
Each Toy Lab sits inside the lab sandbox (`--fg-sandbox`) breaking out up to `max-w-4xl`, with `tabular-nums` on all numeric readouts.
- **Mandatory "Break It" Failure-Mode Lab (at least 1 per lesson):** Provide an explicit interactive toggle/control where the learner intentionally introduces a **real bug or invariant violation** (e.g., forgetting gradient accumulation, missing `await`, skipping a lock, wrong glob path) and observes the broken output in `--fg-danger` (vermilion) versus clean recovery in `--fg-verified` (emerald).
- **Additional Lab Patterns (choose 1–2 more):** Parameter slider + live trade-off readout, discrete stepper / state-machine simulator, or live cost/throughput calculator.

### Beat 4 — Code / Equation Lens
- Use `<CodeLens />` with verbatim source excerpts (`file:line` badge) or worked derivations (`MathBlock` when equations require `KaTeX`).
- Provide 3–6 clickable line annotations explaining **what this enforces** and **what breaks if altered**, each paired with a `CopyPromptButton`.

### Beat 5 — Socratic Checkpoint
- **1–2 Attempt-First Prompts:** Options start unselected; explanation stays hidden until submitted.
- **Progressive Hints:** Reveal 1 level at a time (`Show Hint 1 of N`).
- **Devil's Advocate & Follow-Up:** Reveal *"Why wouldn't `<alternative>` work instead?"* after answering, include `CopyPromptButton`, and provide a direct **"Mark Lesson Complete"** button saved to `localStorage` without gating other lessons.
