# Project Status Contract

A small, **producer-independent** JSON Schema and local CLI for the *last reported project workflow status*. It does not track agents, run workflows or require Wolf Den.

This repository supplies **P04-C01 — Portable Contract & CLI** for [Wolf Den v0.4.0](https://github.com/VesaMalaska/wolf-den/blob/development/docs/ROADMAP.md). See the [approved contract design](https://github.com/VesaMalaska/wolf-den/blob/development/docs/PROJECT-STATUS-CONTRACT-PLAN.md), [local roadmap](docs/ROADMAP.md) and [HandyLab v2 workflow](docs/HANDYLAB-WORKFLOW.md). Implementation in this branch requires integrated WOLFY QA and approval before merging.

## Use the CLI from any project

Requires Node.js 22+ (tested with Node.js 22; Wolf Den development uses Node.js 26). No npm packages or network access required for the CLI and runtime validation. From this checkout:

```sh
# In your OTHER project's root directory:
node /absolute/path/to/project-status-contract/bin/project-status.mjs init
node /absolute/path/to/project-status-contract/bin/project-status.mjs validate
```

Or, if you prefer a globally runnable command, use a local npm link from the contract checkout (`npm link`), then invoke `project-status init` / `project-status validate` in the other project's directory. **No npm publish is needed.** The CLI always resolves the status file relative to the **current working directory**, not the CLI installation location.

`init` creates `.project-status/status.json` as a minimal truthful **unknown-state** snapshot. It uses exclusive file creation and refuses to overwrite an existing status file; it does not change `.gitignore`. The status file is **Git-ignored by default as a setup convention**. Add this to each producing project's `.gitignore` if appropriate:

```gitignore
.project-status/status.json
```

A team may deliberately version its snapshot instead. Protect anything you report as you would other project metadata.

`validate` loads the **bundled JSON Schema** and checks the current project's file. It exits `0` on success, `1` on read/parse/schema errors and `2` on incorrect CLI usage. Field-specific errors identify invalid values; an unsupported schema version is an error. JSON Schema validates *structure*, not the truth of work claims.

### v1 status file

```json
{
  "schemaVersion": 1,
  "updatedAt": "2026-12-03T10:00:00Z",
  "state": "waiting",
  "currentWork": "Review a change",
  "lastCompleted": "Implementation verified",
  "nextAction": "Request WOLFY QA",
  "needsHumanAttention": true,
  "attentionReason": "Review is requested"
}
```

Seven fields are required; `attentionReason` is optional. Unknown descriptions and human attention are explicitly `null`, not omitted; `state` may be `unknown`, `in-progress`, `waiting`, `blocked` or `idle`. The `updatedAt` timestamp must be RFC 3339 with `Z`/`z` or an explicit offset (uppercase or lowercase `T` is accepted); timestamp age **is not a heartbeat**. `in-progress` does not mean an agent is currently running. A producer's `nextAction: null` means *unknown*, and must not be silently replaced with a stale manual suggestion. Extra properties are rejected in v1. The schema accepts actual calendar dates with fractional seconds and explicit offsets; leap-second timestamps are not supported.

## Portable schema and TypeScript types

The single source of truth is [`schema/project-status-v1.schema.json`](schema/project-status-v1.schema.json), a JSON Schema Draft 2020-12 document. Other runtimes can validate the file with a standards-compliant JSON Schema validator (with date-time format validation enabled). The Node CLI uses a **small fail-closed evaluator** for only the standard JSON Schema keywords actually used by this v1 file, instead of shipping a dependency or duplicating the contract. Adding unsupported assertion keywords requires an intentional validator update; this is not a general-purpose JSON Schema engine.

Optional [`types/project-status.d.ts`](types/project-status.d.ts) is **generated**, not separately maintained:

```sh
npm run types:generate
npm run types:check
```

This generator supports only the agreed small v1 schema vocabulary and fails when the field shape changes unexpectedly. TypeScript typing helps producers at compile time but does **not** validate JSON at runtime. Use `project-status validate` or another runtime JSON Schema validator for actual status files.

## Verification

The runtime CLI and default checks do not require npm dependencies. TypeScript validation uses a **pinned development-only TypeScript dependency**, installed once in this checkout:

```sh
npm run check            # Node tests + schema/type generation consistency; no install needed
npm install              # Install the pinned TypeScript compiler for development checks
npm run typecheck        # Type-check valid and @ts-expect-error examples
```

The TypeScript compiler is not a dependency of the status CLI or of non-TypeScript producers.

`tests/type-usage.ts` includes positive examples and `@ts-expect-error` assertions for invalid types. The CLI test suite exercises initialization from a different directory, repeat/no-overwrite behavior, symlinks, invalid JSON/version/types and path-specific diagnostics.

## Explicit scope boundaries

The reporter skill is a later **P04-C02** deliverable in HandyLab Skills Library; Wolf Den reads this contract in **P04-C03/C04**. This package never writes to the Wolf Den registry or invokes an agent. No database, daemon, watcher, agent heartbeat, event stream, project-wide discovery or publishing infrastructure.
