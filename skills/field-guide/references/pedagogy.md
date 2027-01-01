# Pedagogical Specification: The 5-Beat Lesson Rhythm

Every Field Guide lesson follows a strict **5-Beat Lesson Rhythm** inspired by Distill.pub interactive essays and Stripe Press technical monographs. Never skip a beat or collapse multiple beats into a wall of static prose.

---

## Core Teaching Principles

1. **Intuition Before Formalism:** Start with the physical, mechanical, or human-scale problem before introducing notation, abstractions, or APIs.
2. **Concrete Before Abstract:** Show a specific 3-node or 4-element example before stating the general \(O(N)\) or distributed invariant.
3. **Active Manipulation Over Passive Reading:** Whenever a learner could *adjust* a parameter to watch a trade-off emerge, build an interactive Toy Lab instead of describing the trade-off in three extra paragraphs.
4. **Honest Trade-Offs:** Explicitly name what breaks, what costs more memory/latency, and why simpler alternatives fail.
5. **Inline Concept Anchoring:** Wrap domain-specific terms on first appearance per major section with `<Term id="..." />` so learners can open the Field Glossary Drawer without losing scroll position.

---

## Beat 1 — Intuition Hook & Deep Theory

**Goal:** Make the learner feel *why* this mechanism had to be invented, then build rigorous mental machinery.

- **Hook (2–3 crisp paragraphs):** Open with a concrete tension or failure scenario (e.g., *"What happens when two leaders think they hold the lock at the same millisecond?"* or *"Why does attention run out of memory bandwidth long before GPU FLOPs saturate?"*).
- **Core Mechanics:** Explain the mechanism step-by-step in plain English. Keep prose column width comfortable (`max-w-[72ch]`), with short paragraphs and scannable subheadings.
- **Go Deeper (`<details>`):** Place heavy mathematical derivations, proofs, byte-level wire layouts, or edge-case state tables inside clean expandable `<details>` blocks labeled e.g. `Go Deeper: Formal Derivation & Invariants`. This keeps the primary narrative uncluttered while preserving full depth.

---

## Beat 2 — Mental Map & Diagrams

**Goal:** Connect the new concept to structures the learner already knows, and make spatial/temporal relationships visible.

- **Analogy Bridge:** Explicitly map the concept onto a familiar mental model—and immediately state **where the analogy breaks** so the learner does not carry false assumptions forward.
- **1–2 Strict-Mode Mermaid Diagrams:** Render architecture flows, state machines, sequence diagrams, or memory hierarchies using `<MermaidDiagram />` (`securityLevel: "strict"`).
  - Keep node labels short (3–6 words) and quote labels containing parentheses or symbols.
  - Pair every diagram with a 1-sentence caption stating *what invariant to look for*.

---

## Beat 3 — Interactive Toy Labs

**Goal:** Turn passive theory into tactile intuition through **2–3 interactive widgets** per lesson using `framer-motion` and React state.

Each Toy Lab lives inside a dark-slate lab frame (`#0F172A`) breaking out slightly wider (`max-w-4xl`) than the prose column, with `tabular-nums` on all live readouts.

### Approved Toy Lab Patterns (Choose 2–3 That Fit the Topic)

1. **Parameter Slider + Live Trade-Off Readout:** Adjust batch size, quorum size, cache capacity, or learning rate and watch latency, memory footprint, or error bars update in real time.
2. **Discrete Stepper / State-Machine Simulator:** Step forward/backward through an algorithm (e.g., packet handshake, gradient step, Raft election, Merkle proof verification) with highlighted active state transitions.
3. **Failure / Edge-Case Injector:** Toggle fault conditions (dropped packet, clock skew, hash collision, NaN overflow, stale cache) and watch how the protocol detects or recovers from it.
4. **Live Cost / Throughput Calculator:** Compare two competing designs side-by-side (e.g., naive vs. tiled memory reads, polling vs. event-driven wakeups) as input scale grows.

**Non-negotiable rule:** Every control must change visible state or computed output. Never ship decorative sliders or non-functional buttons.

---

## Beat 4 — Code / Equation Lens

**Goal:** Ground the mental model in real, verifiable artifacts using `<CodeLens />`.

- **For Codebases:** Use verbatim excerpts from the studied repository (never fabricated pseudo-APIs). Include file path and line context in the header.
- **For Papers / Lectures / Math:** Present the exact core equations, recurrence relations, or reference pseudocode line-by-line.
- **Interactive Line Annotations:** Provide 3–6 clickable annotation callouts tied to specific line ranges. Selecting a line highlights it in `#0F172A` / cobalt accent and displays:
  - **What this line enforces** (the invariant or boundary condition).
  - **What breaks if removed or altered.**

---

## Beat 5 — Socratic Checkpoint

**Goal:** Verify genuine understanding rather than passive skimming, using `<SocraticCheck />`.

Include **1–2 Socratic checkpoints** at the end of every lesson:
1. **Attempt-First Prompt:** Ask a prediction or diagnosis question (*"Given these parameters, which invariant fails first?"*). Require the learner to commit to an option before revealing feedback.
2. **Progressive Hints (2–3 click-to-reveal levels):**
   - *Hint 1:* Points attention to the relevant mechanism or constraint without giving away the answer.
   - *Hint 2:* Narrows the comparison to two candidate behaviors.
   - *Hint 3 (optional):* Walks through the first half of the deduction.
3. **Devil's-Advocate Follow-Up:** Once answered, present an explicit *"Why wouldn't `<simpler alternative>` work instead?"* reflection toggle to cement boundary conditions.
4. **Completion Persistence:** Provide a **"Mark Lesson Complete"** control persisted to `localStorage` (guarded inside `useEffect` after mount) so the sidebar and overview reflect mastery progress.

---

## Pacing & Calibration Checklist

- [ ] Lesson opens with a tangible problem before naming abstractions.
- [ ] All 5 beats appear in order and reinforce the same core mental model.
- [ ] At least 2 interactive Toy Labs respond meaningfully to user input.
- [ ] `<CodeLens />` annotations explain *why*, not just syntax.
- [ ] `<SocraticCheck />` enforces attempt-first reasoning without spoiling on initial render.
- [ ] 5–10 glossary `<Term />` anchors appear naturally across the lesson.
