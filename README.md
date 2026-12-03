# Project Status Contract

A small, **producer-independent** JSON snapshot contract and CLI for reporting the *last known project workflow status*.

This is the separate contract repository for [Wolf Den v0.4.0 — Project Awareness](https://github.com/VesaMalaska/wolf-den/blob/development/docs/ROADMAP.md), **not** a Wolf Den dependency or an agent orchestrator. Any workflow or human should be able to produce a conforming snapshot.

## Current status

**Planning and HandyLab v2 setup only.** Implementation of `P04-C01` is **not authorized yet**. See the [Chunk roadmap](docs/ROADMAP.md) and [agent instructions](AGENTS.md).

Approved v1 design: one `.project-status/status.json` file per producer project, JSON Schema as portable source of truth, seven required fields (with explicit nullable unknown values where appropriate), optional `attentionReason`, and the five states `unknown`, `in-progress`, `waiting`, `blocked`, `idle`. See [Wolf Den's approved contract plan](https://github.com/VesaMalaska/wolf-den/blob/development/docs/PROJECT-STATUS-CONTRACT-PLAN.md) for precise rules.

Planned deliverables, tracked as **one HandyLab v2 Chunk**: [#1 schema/fixtures](https://github.com/VesaMalaska/project-status-contract/issues/1), [#2 derived TS types](https://github.com/VesaMalaska/project-status-contract/issues/2), [#3 safe init/validate CLI](https://github.com/VesaMalaska/project-status-contract/issues/3). One future draft PR, one integrated QA, **WOLFY APPROVAL** before merge.

Snapshot files should be **Git-ignored by default** in producing projects (operator choice; CLI won't edit their `.gitignore`). A snapshot is not a heartbeat. No agent process monitoring, service, daemon or automatic orchestration.

**Usage examples will be added only when the CLI is actually implemented and verified.**
