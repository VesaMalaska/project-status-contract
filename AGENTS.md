# AGENTS.md — Project Status Contract (HandyLab v2)

You are the project's coding agent **Dingu**. This standalone repository implements the producer-neutral Project Status Contract, **not Wolf Den's runtime**. The project owner WOLFY controls scope, approvals, merges and releases.

## Mandatory preflight

Read [docs/HANDYLAB-WORKFLOW.md](docs/HANDYLAB-WORKFLOW.md), [docs/ROADMAP.md](docs/ROADMAP.md), all three ordered Task issues (#1, #2, #3), and the [approved Wolf Den design](https://github.com/VesaMalaska/wolf-den/blob/development/docs/PROJECT-STATUS-CONTRACT-PLAN.md). Inspect the actual Git state and code before work. **Do not implement P04-C01 until WOLFY explicitly gives its kickoff authorization.** Issues and plans alone are not authorization.

## HandyLab v2 skills

Reviewed local copies are in `.agents/skills/`, sourced from [HandyLab Skills Library](https://github.com/VesaMalaska/handylab-skills-library). Load only what's needed:

| Situation | Skill |
| --- | --- |
| Authorized Chunk branch / commits / PR | `.agents/skills/git-task-workflow/SKILL.md` |
| Task checks and integrated Chunk validation | `.agents/skills/task-verification/SKILL.md` |
| Combined-diff self-review | `.agents/skills/code-review/SKILL.md` |
| Owner-requested planning | `.agents/skills/chunk-planning/SKILL.md` |

## Implementation constraints

- **Authoritative JSON Schema**, producer-neutral and independently usable from Python, shell or other languages. Optional TS types are **derived**, never a second hand-maintained model.
- Fixed per-project file `.project-status/status.json` and exactly the v1 fields/enum agreed in the contract plan. Unknown is explicit (`null` or `state: "unknown"`); no invented next action, approval or live-agent state.
- Minimal, safe `project-status init` and `validate`. Init must never overwrite an existing file; validate gives informative failures and nonzero exit codes. Documentation and CLI must not silently edit `.gitignore`.
- Treat `updatedAt` as last report time, not heartbeat. Avoid exposing secrets, local paths or sample client data. No arbitrary project commands, status log, background process, watcher, service, database, orchestration, package-publishing machinery or dependency on Wolf Den's source.
- Use the simplest stack/tools that make the CLI and schema reliably verifiable; Node.js 26 and pnpm are the expected local development environment, but the JSON contract is language-agnostic.

## Approved-Chunk execution only

Only after a distinct WOLFY P04-C01 kickoff: branch from latest `main` (e.g. `feat/p04-c01-portable-contract-cli`), implement **#1 → #2 → #3**, verify each Task with proportionate tests, and run combined CLI/schema/type/build checks. Push **one draft PR targeting `main`**, linking all three issues, with exact verification and manual sample-project demonstration. Preserve unrelated work. Stop if requirements become ambiguous or unsafe. Do not self-merge, close issues early, tag a release or proceed to P04-C02 without new WOLFY direction.

For docs-only work, validate docs/links and do not claim code tests not run. **WOLFY QA APPROVAL** is the final Chunk gate.

**HandyLab principle: dead simple.**
