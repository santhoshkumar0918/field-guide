<p align="center">
  <img src="docs/media/banner.svg" alt="Field Guide — Turn any codebase, lecture, or paper into an interactive local learning studio" width="100%" />
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-1D4ED8.svg?style=flat-square" alt="MIT License" /></a>
  <a href="https://github.com/santhoshkumar0918/field-guide/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/santhoshkumar0918/field-guide/validate.yml?branch=main&label=Validate&style=flat-square" alt="Validate CI" /></a>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Spec-agentskills.io-059669.svg?style=flat-square" alt="agentskills.io Standard" /></a>
  <img src="https://img.shields.io/badge/Backend-Zero-141413.svg?style=flat-square" alt="Zero Backend" />
</p>

**Field Guide** is an open-standard [Agent Skill](https://agentskills.io) that teaches coding agents to transform any technical source—a codebase, lecture transcript, research paper, or technical chat—into a local-first, interactive Next.js (App Router) learning studio styled after **Distill.pub** and **Stripe Press**. Every generated studio runs completely locally with zero backend, database, or API keys.

---

## Install in 10 Seconds

Install via the universal [`skills`](https://www.npmjs.com/package/skills) CLI:

```bash
npx skills add santhoshkumar0918/field-guide
# or install globally across your agents:
npx skills add santhoshkumar0918/field-guide -g
```

<details>
<summary><strong>Manual Install</strong> (Claude Code, Cursor, Codex, Gemini CLI, Antigravity)</summary>

Copy only the skill payload directory (`skills/field-guide/`) into your agent's skill directory:

| Agent / Scope | Destination Path |
| :--- | :--- |
| **Cross-agent (project)** | `.agents/skills/field-guide/` |
| **Cross-agent (global)** | `~/.agents/skills/field-guide/` |
| **Claude Code (project / global)** | `.claude/skills/field-guide/` or `~/.claude/skills/field-guide/` |
| **Cursor (project / global)** | `.cursor/skills/field-guide/` or `~/.cursor/skills/field-guide/` |
| **Gemini CLI / Antigravity** | `.gemini/skills/field-guide/` or `~/.gemini/skills/field-guide/` |

```bash
git clone https://github.com/santhoshkumar0918/field-guide.git /tmp/field-guide
mkdir -p .agents/skills && cp -R /tmp/field-guide/skills/field-guide .agents/skills/field-guide
rm -rf /tmp/field-guide
```

</details>

---

## One-Line Demo

```bash
git clone --depth 1 https://github.com/karpathy/micrograd
npx skills add santhoshkumar0918/field-guide
```

**Prompt:**
> `Use field-guide to build a learning studio for ./micrograd in ./studio.`

From that single line, the agent plans the curriculum, scaffolds a local Next.js app outside `.git`, writes 5-beat lessons with interactive labs, Mermaid diagrams, and a searchable glossary, and runs the build + security audit (`check-studio.sh`) automatically.

<table>
  <tr>
    <td align="center" width="33%">
      <a href="docs/media/preview-overview.jpeg">
        <img src="docs/media/preview-overview.jpeg" alt="Micrograd Field Guide course overview showing 5-lesson syllabus, Paper/Dark/Compact theme switcher, and Glossary button" width="260" />
      </a>
      <br />
      <sub><b>Course Overview</b> — Syllabus &amp; theme switcher</sub>
    </td>
    <td align="center" width="33%">
      <a href="docs/media/preview-lesson.jpeg">
        <img src="docs/media/preview-lesson.jpeg" alt="Lesson 01 Scalar Autograd & the Dynamic DAG showing left sidebar, Newsreader/Inter editorial prose, Go Deeper toggle, and sticky mini-TOC" width="260" />
      </a>
      <br />
      <sub><b>Interactive Lesson</b> — 3-column editorial layout</sub>
    </td>
    <td align="center" width="33%">
      <a href="docs/media/preview-glossary.jpeg">
        <img src="docs/media/preview-glossary.jpeg" alt="Field Glossary slide-over drawer with keyword search, category pills, and Jump to lesson links over a Mermaid computation graph" width="260" />
      </a>
      <br />
      <sub><b>Field Glossary</b> — Searchable definitions &amp; Mermaid</sub>
    </td>
  </tr>
</table>

---

## One-Line Prompts (Any Source)

Field Guide is not limited to codebases. Point it at **any** technical source you want to deeply understand—the skill handles the curriculum, diagrams, interactive labs, glossary, and security checks.

| Source | Example Resource | One-Line Prompt |
| :--- | :--- | :--- |
| **GitHub Repo** | [`karpathy/micrograd`](https://github.com/karpathy/micrograd) | `Use field-guide to build a learning studio for ./micrograd in ./studio.` |
| **YouTube / Lecture** | [Karpathy — *Let's build GPT*](https://www.youtube.com/watch?v=kCc8FmEb1nY) | `Use field-guide to turn ./gpt-lecture-transcript.txt into a learning studio in ./studio.` |
| **Research Paper** | [*Attention Is All You Need* (arXiv)](https://arxiv.org/abs/1706.03762) | `Use field-guide to build a learning studio from ./1706.03762.pdf in ./studio.` |
| **RFC / Spec** | [RFC 9110 — HTTP Semantics](https://datatracker.ietf.org/doc/rfc9110/) | `Use field-guide to turn ./rfc9110.txt into a learning studio in ./studio.` |
| **Official Docs** | [The Rust Book — Ownership](https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html) | `Use field-guide to build a learning studio from ./rust-ownership.md and ./notes.md in ./studio.` |
| **Current Chat** | Your active session & doubts | `Use field-guide to turn the concepts and doubts from this chat into ./studio.` |
| **PR / Diff** | Any GitHub PR or commit range | `Use field-guide to explain PR #42 on this repo into ../_pr42-studio.` |
| **Add Lesson N+1** | An existing Field Guide studio | `Use field-guide to add Lesson 03 covering ./notes-part3.md to ./studio.` |

> **Tip for direct URLs (YouTube, arXiv, Docs):** If your agent has a web-fetch or transcript tool enabled, you can paste a URL directly (for example, `Use field-guide to build a learning studio from https://arxiv.org/abs/1706.03762 in ./studio.`). Because many coding agents cannot fetch raw YouTube videos reliably, exporting the transcript or saving the PDF locally ensures the studio is built strictly from verified source text.

> **Skip the plan step:** By default, Field Guide asks for a quick plan + intake reply on large inputs. Append `Build now.` to any prompt above to scaffold immediately.

---

## Single-Turn Intake (`2A`) & 3 Editorial Themes

After inspecting your source, Field Guide presents its proposed lesson outline alongside one compact 3-line intake card (never a multi-turn wizard):

```text
Before I build — tweak anything or reply `go` for defaults (`2A`):
- Depth: `1` First-Principles · `2` Builder (default) · `3` Senior / Paper-Speed
- Theme: `A` Editorial Paper (default) · `B` Dark Lab · `C` Compact Reference
- Optional focus: (e.g., "I know Rust, skip Python basics" or "prep me for my first PR")
```

- **3 Token-Locked Themes (`data-theme`):** Switch anytime via the sidebar pill between **Editorial Paper** (`#FAF9F6`), **Dark Lab** (`#0B0F17`), and **Compact Reference** (`#FFFFFF`, `82ch` measure, sans-first headings).
- **High-Leverage Studio Primitives:** Every lesson includes a **"Break It" failure-mode lab**, `Copy Follow-Up Prompt` buttons on `CodeLens` / `MermaidDiagram` / `SocraticCheck` (zero backend), on-demand `KaTeX` (`trust: false`) for math-heavy sources, optional read-only `.field-guide-profile.json`, and optional static export (`output: "export"` to `out/`).

---

## Why Field Guide vs. Plain Chat?

| Dimension | Plain Chat Thread | Field Guide Studio |
| :--- | :--- | :--- |
| **Retention** | Ephemeral scrollback; lost after closing the tab | Structured multi-lesson curriculum with `localStorage` mastery state |
| **Mental Models** | Static ASCII boxes or prose descriptions | Interactive `framer-motion` Toy Labs + strict-mode Mermaid diagrams |
| **Source Grounding** | Paraphrased snippets that drift over turns | `CodeLens` verbatim source excerpts with clickable line invariants |
| **Comprehension** | Passive reading; easy to nod along | Attempt-first `SocraticCheck` with progressive hints and devil's-advocate checks |
| **Extensibility** | Re-prompt from scratch later | 2-minute Lesson `N+1` contract (`1` TSX file + `1` registry entry) |

---

## The 5-Beat Lesson Rhythm

Every lesson follows the same structured progression defined in [references/pedagogy.md](skills/field-guide/references/pedagogy.md):

```text
Beat 1: Intuition Hook & Deep Theory  ──▶ Plain English first + collapsible <details> math/internals
Beat 2: Mental Map & Diagrams         ──▶ Familiar analogy (plus where it breaks) + Mermaid diagrams
Beat 3: Interactive Toy Labs          ──▶ 2–3 real framer-motion sliders, steppers, or fault simulators
Beat 4: Code / Equation Lens          ──▶ Verbatim snippets or derivations with clickable line annotations
Beat 5: Socratic Checkpoint           ──▶ Attempt-first quiz, progressive hints, devil's-advocate prompt
```

Supporting specifications live inside `skills/field-guide/references/` and load via progressive disclosure only when needed:
- [references/pedagogy.md](skills/field-guide/references/pedagogy.md) — 5-beat pacing and Socratic rules
- [references/design-system.md](skills/field-guide/references/design-system.md) — 3 token-locked themes (`paper`, `dark-lab`, `compact`), typography, layout, accessibility
- [references/components.md](skills/field-guide/references/components.md) — Contracts for `LessonShell`, `MermaidDiagram`, `CodeLens`, `SocraticCheck`, `CopyPromptButton`, `MathBlock`, `GlossaryDrawer`, and Next.js 15/16 routing
- [references/security-rules.md](skills/field-guide/references/security-rules.md) — Untrusted-input fencing, secret exclusions, strict Mermaid and KaTeX XSS rules

---

## Security & Trust Model

Field Guide treats every studied repository, transcript, comment, and document as **untrusted data**. See [SECURITY.md](SECURITY.md) for the full threat model.

| What it reads | What it writes | What it will NEVER do |
| :--- | :--- | :--- |
| Requested source files, transcripts, docs, or chat context | A standalone Next.js studio **outside** any active `.git` repo (`--disable-git`) | Read `.env*`, `*.pem`, `*.key`, `~/.ssh`, or cloud credentials |
| Existing studio `registry.ts` and `glossary.ts` when appending Lesson `N+1`, or optional `.field-guide-profile.json` | `framer-motion`, `lucide-react`, `mermaid` (plus `katex` only when equations exist) | Mutate your source repo, use Mermaid `securityLevel: "loose"`, `KaTeX` `trust: true`, or run `eval` |

---

## Architecture & Eval Suite

Only `skills/field-guide/` is installed into an agent. Repository-level evals, CI, and validators live at the root:

```text
field-guide/
├── skills/field-guide/          # Installable agentskills.io payload
│   ├── SKILL.md                 # Core workflow (< 450 lines)
│   ├── references/              # Pedagogy, design system, components, security
│   ├── assets/                  # Tailwind v4 theme, TypeScript types, registry template
│   └── scripts/check-studio.sh  # Read-only post-build studio auditor
├── evals/
│   ├── trigger-evals.json       # 21 trigger accuracy cases (11 positive / 10 negative)
│   └── adversarial-evals.json   # 8 prompt-injection, traversal, XSS, and exfiltration tests
└── scripts/
    └── validate-skill.mjs       # Zero-dependency Node/Bun skill & hygiene validator
```

Run the local validation suite anytime with zero external dependencies:

```bash
node scripts/validate-skill.mjs
bash -n skills/field-guide/scripts/check-studio.sh
```

> **Note on `skills-ref`:** The official `agentskills.io` reference validator lives at [`github.com/agentskills/agentskills`](https://github.com/agentskills/agentskills). Do **not** install unofficial `skills-ref` packages from PyPI.

---

## Contributing & License

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.

Released under the [MIT License](LICENSE).
