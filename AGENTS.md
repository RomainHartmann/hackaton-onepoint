# CLAUDE.md

## Project

- **Name:** Hackathon Epitech × onepoint
- **Date:** 2026-12-04 (today), final commit deadline at 17:00
- **Brief:** Build one or more AI agents (agentic workflow) that audit a code repository on three axes: **accessibility**, **security**, and **green IT**. The agents receive a repo, explore it, and produce an audit report.
- **Judging:** Last commit pushed to GitHub before 17:00. No demo/presentation.

## Architecture

The system is a harness-driven multi-agent pipeline:

1. A harness gives agents access to files and the terminal of a target repository.
2. Agents explore the repo and run checks per audit axis.
3. Output: a structured audit report.

## Audit axes

- **Accessibility:** WCAG compliance, semantic HTML, ARIA, color contrast, keyboard navigation, alt text, etc.
- **Security:** OWASP top 10, secrets in code, dependency vulnerabilities, injection risks, auth issues, etc.
- **Green IT:** Bundle size, unnecessary dependencies, inefficient queries, unoptimized assets, excessive re-renders, etc.

## Tech choices

- AI: Claude API (Anthropic) — models `claude-sonnet-5-5` / `claude-opus-5-5` via `@anthropic-ai/sdk` or `anthropic` Python SDK
- Harness/orchestration: Claude Code (Claude Code SDK or subprocess)
- Language/framework: Python 3 (scanners déterministes, `tools/`) + agents Claude Code (`.claude/agents/`, orchestrés par `/audit`)

## Rules

- Push only to this GitHub repo
- No presentation — the report output IS the deliverable
- Keep commits clean and meaningful

## Workflow d'audit (implémenté)

- Pour auditer un dépôt : `/audit <chemin-du-depot>` (voir `.claude/commands/audit.md` et `README.md`).
- Les dépôts à auditer se clonent dans `depots/` (ignoré par git).
- Fichiers intermédiaires : `travail/<nom>/` ; rapports finaux : `rapports/<nom>.md`.
- Ne jamais modifier le code des dépôts audités ni lancer leurs scripts (`npm install`, `node`…).
