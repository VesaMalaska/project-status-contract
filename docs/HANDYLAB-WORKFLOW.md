# HandyLab v2 workflow — project-status-contract

**Repository:** [VesaMalaska/project-status-contract](https://github.com/VesaMalaska/project-status-contract)  
**Product context:** [Wolf Den P04 → v0.4.0 Project Awareness](https://github.com/VesaMalaska/wolf-den/blob/development/docs/ROADMAP.md)  
**Integration branch here:** `main`.

This repository contains **P04-C01 — Portable Contract & CLI**. It is a standalone contract/tool, not a Wolf Den submodule or agent runner. Its implementation Chunk is **not authorized merely by the existence of issues or this documentation**.

**Phase** = planned Wolf Den release v0.4.0. **Chunk** = one coherent integrated outcome; **Task** = one ordered GitHub issue. One explicitly authorized Chunk normally uses **one branch + one draft PR + one integrated WOLFY QA gate**. Dingu can complete the three Tasks in order without asking between them **only after WOLFY authorizes P04-C01**.

1. Read [AGENTS.md](../AGENTS.md), this document, the [Roadmap](ROADMAP.md), [Wolf Den's approved design](https://github.com/VesaMalaska/wolf-den/blob/development/docs/PROJECT-STATUS-CONTRACT-PLAN.md), and all three linked issues.
2. Check current repository/branch/worktree and prerequisites. Keep unrelated work safe.
3. On explicit Chunk authorization, branch from current `main` (e.g. `feat/p04-c01-portable-contract-cli`). Commit useful task checkpoints, run proportionate checks and continue in specified issue order.
4. After T03, run integrated tests, rebuild/generate types as applicable, test in a **separate sample project directory**, review the combined diff, secrets, portability, error handling and no-overwrite behavior.
5. Push one Chunk branch and open one **draft PR to `main`** linking #1, #2 and #3. Document exact passed/failed/not-run checks and a manual demonstration of `init` and `validate`.
6. **STOP for WOLFY QA APPROVAL and merge authorization.** Never self-merge, tag/release or start P04-C02.

Stop early for scope drift, destructive Git changes, material design ambiguity, unsafe file operations or repeated failed verification. Resume an interrupted Chunk using actual Git/issue/PR facts, not an imaginary agent heartbeat.

This repository's local `.agents/skills` files are reviewed copies from [HandyLab Skills Library](https://github.com/VesaMalaska/handylab-skills-library), not auto-synchronized. Load only relevant skills. The future **project-status-reporter** skill belongs to **P04-C02**, not this Chunk.

**HandyLab principle:** the smallest useful reliable work, with human approval intact.
