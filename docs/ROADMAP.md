# Project Status Contract — Roadmap

**Status:** P04-C01 implementation **explicitly authorized by WOLFY on 2026-12-03**, with three ordered GitHub Task issues. [Implementation PR #5](https://github.com/VesaMalaska/project-status-contract/pull/5) is the integrated Chunk review record; WOLFY's merge and release approvals remain separate.  
**Project:** Independent contract/CLI repository supporting [Wolf Den v0.4.0](https://github.com/VesaMalaska/wolf-den/blob/development/docs/ROADMAP.md).  
**Approved design:** [Project Status Contract Plan](https://github.com/VesaMalaska/wolf-den/blob/development/docs/PROJECT-STATUS-CONTRACT-PLAN.md).  
**Workflow:** [HandyLab v2](HANDYLAB-WORKFLOW.md). Target branch in this repository is `main`.

## P04 — v0.4.0 Project Awareness (Wolf Den release)

This repo owns only the **portable contract foundation** for that release; the reporter skill and Wolf Den provider/cockpit work happen in other repositories and later Chunks. Do not treat merging a PR here as a Wolf Den release.

### P04-C01 — Portable Contract & CLI (authorized Chunk)

**Outcome:** A non-HandyLab, non-Wolf-Den producer can initialize and validate one versioned JSON project-status snapshot independently.

**In scope:** one fixed `.project-status/status.json` path per producer project, v1 JSON Schema with seven required fields and optional `attentionReason`, valid/invalid fixtures, optional schema-derived TS types, minimal non-destructive `project-status init` and `project-status validate` CLI, simple usage/ignore guidance.

**Out of scope:** Wolf Den runtime integration, reporter skill, agent sessions/heartbeats, activity history, issue/PR reference fields, project scanning, event bus, daemon, database, CI/publishing infrastructure and CLI mutation of `.gitignore`.

**Ordered Task issues (actual GitHub issues):**

1. [#1 — Define v1 JSON Schema and validation fixtures](https://github.com/VesaMalaska/project-status-contract/issues/1)
2. [#2 — Generate optional TypeScript types from the schema](https://github.com/VesaMalaska/project-status-contract/issues/2) (depends on #1)
3. [#3 — Implement safe project-status init / validate CLI](https://github.com/VesaMalaska/project-status-contract/issues/3) (depends on #1; combined demonstration after #2)

**Integrated Chunk acceptance:**
- [ ] Valid and unknown-valued snapshots pass the portable authoritative JSON Schema; malformed, missing-field, wrong-type/version and timestamp examples fail with useful diagnostics.
- [ ] Optional TS types are reproducibly derived from the same schema; no Wolf Den or HandyLab runtime dependency.
- [ ] `init` creates a valid **unknown-state** snapshot and never overwrites an existing file; `validate` accepts valid input and returns a nonzero exit on failure.
- [ ] From a different sample project directory, show actual command invocations, a successful initialization + validation, an invalid sample rejection and a non-destructive second initialization.
- [ ] Document Git-ignore-by-default as an **operator action**, not a CLI side effect.
- [ ] Combined tests/build/review and limitations reported in **one unmerged draft PR to `main`** for WOLFY QA.

**Human acceptance:** review the one combined draft PR and actual CLI demonstration. **WOLFY APPROVAL** is required before merge. Creating issues, this roadmap or a docs PR does not grant kickoff approval.

### Following Wolf Den Chunks (outlines only)

- **P04-C02:** reporter skill and one producing project, in HandyLab Skills Library (after accepted C01)
- **P04-C03:** Wolf Den read-only discovery/validation provider
- **P04-C04:** cockpit rendering, Next Action migration and real Kitty QA

These are **not tasks of this repository** and are not authorized by P04-C01.
