# Contributing to Field Guide

Thank you for helping improve `field-guide`. Keep changes focused, topic-agnostic, and compliant with the `agentskills.io` specification.

---

## Local Validation

Before opening a pull request, run the zero-dependency validator and shell syntax checks from the repository root:

```bash
node scripts/validate-skill.mjs
bash -n skills/field-guide/scripts/check-studio.sh
```

If `shellcheck` is installed locally, run it as well:

```bash
shellcheck skills/field-guide/scripts/check-studio.sh
```

---

## Design & Compliance Rules

1. **Skill Payload Purity:** Keep `skills/field-guide/` limited to `SKILL.md`, `references/`, `assets/`, and `scripts/`. Repository-level docs, CI, and evals belong at the root.
2. **Context Budget:** Keep `skills/field-guide/SKILL.md` strictly under **450 lines**. Move detailed specifications into `skills/field-guide/references/`.
3. **Topic-Agnostic & Clean:** Never commit personal paths, private repositories, credentials, or AI attribution trailers.
4. **Zero-Backend Guarantee:** Generated studios must remain frontend-only Next.js apps with no backend, database, or extra runtime dependencies beyond `framer-motion`, `lucide-react`, and `mermaid`.
5. **Eval Coverage:** When changing trigger behavior or security boundaries, update `evals/trigger-evals.json` or `evals/adversarial-evals.json` to match.

---

## Commit & PR Guidelines

Use [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` new pedagogical pattern, component contract, or eval coverage
- `fix:` bug fix in skill instructions, templates, or validator
- `docs:` README, reference clarifications, or media updates
- `ci:` workflow or tooling updates

Keep pull requests small, verify all checklist items in `.github/PULL_REQUEST_TEMPLATE.md`, and update `CHANGELOG.md` under `[Unreleased]` when appropriate.
