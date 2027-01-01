# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2027-01-01

### Added
- Initial `agentskills.io`-compliant `field-guide` skill (`skills/field-guide/SKILL.md`).
- Progressive-disclosure reference specifications: `pedagogy.md` (5-Beat Lesson Rhythm), `design-system.md` (60-30-10 editorial theme, `Newsreader`/`Inter`/`JetBrains Mono`), `components.md` (`LessonShell`, `MermaidDiagram`, `CodeLens`, `SocraticCheck`, `GlossaryDrawer`, `Term`), and `security-rules.md`.
- Studio starter assets (`globals.template.css`, `types.template.ts`, `registry.template.ts`).
- Read-only post-build studio auditor (`skills/field-guide/scripts/check-studio.sh`).
- Zero-dependency skill & hygiene validator (`scripts/validate-skill.mjs`), trigger/adversarial eval suites (`evals/`), and GitHub Actions validation workflow.
