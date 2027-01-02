# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2027-01-02

### Added
- **Single-Turn Plan + Intake Card (`2A` default):** Merges plan approval with compact `Depth` (`1`/`2`/`3`), `Theme` (`A`/`B`/`C`), and optional focus selection in one turn.
- **4-Persona Adaptive Pedagogy:** Calibrates pacing for Level 1 (Beginner), Level 2 (Cross-Domain Builder), Level 3 (Senior Engineer Repo/PR), and Level 3 (Researcher/Paper) without duplicating parallel rewrites, plus non-gated lesson navigation.
- **3 Token-Locked Editorial Themes:** `data-theme="paper" | "dark-lab" | "compact"` in `globals.template.css` with a `localStorage`-persisted runtime theme switcher pill.
- **PR / Diff Mode:** Read-only `gh pr view` / `gh pr diff` or `git diff` / `git show` turned into a focused 1–2 lesson monograph.
- **High-Leverage Studio Primitives:** `CopyPromptButton` on `CodeLens`, `MermaidDiagram`, and `SocraticCheck`; mandatory "Break It" failure-mode lab per lesson; on-demand `KaTeX` (`MathBlock`/`MathInline` locked to `trust: false`); optional read-only `.field-guide-profile.json`; and optional static export (`output: "export"`).
- **Route & Security Hardening:** Next.js 15/16 `lesson-page.template.tsx`, `lessonHref()`, extended `check-studio.sh` static/HTTP route and `trust: true` audits, plus expanded evals.

## [0.1.0] - 2027-01-01

### Added
- Initial `agentskills.io`-compliant `field-guide` skill (`skills/field-guide/SKILL.md`).
- Progressive-disclosure reference specifications: `pedagogy.md` (5-Beat Lesson Rhythm), `design-system.md` (60-30-10 editorial theme, `Newsreader`/`Inter`/`JetBrains Mono`), `components.md` (`LessonShell`, `MermaidDiagram`, `CodeLens`, `SocraticCheck`, `GlossaryDrawer`, `Term`), and `security-rules.md`.
- Studio starter assets (`globals.template.css`, `types.template.ts`, `registry.template.ts`).
- Read-only post-build studio auditor (`skills/field-guide/scripts/check-studio.sh`).
- Zero-dependency skill & hygiene validator (`scripts/validate-skill.mjs`), trigger/adversarial eval suites (`evals/`), and GitHub Actions validation workflow.
