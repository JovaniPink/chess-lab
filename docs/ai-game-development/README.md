# AI development profile: Chess Lab

**Reviewed:** 29 November 2026. **Repository baseline:** `a466c42f95892ccc413fe0db60deb44d95ac22d2`.

Use the [shared AI game-development playbook](ai-game-dev-agents-skills-guide-2026.md) and [adaptable templates](templates/README.md) alongside the existing [AGENTS.md](../../AGENTS.md). The root instructions, package scripts, product contracts, and deployment contract remain authoritative. This profile does not install a skill or MCP server, enable a paid model, or change the application's product scope.

## Actual application and toolchain

Chess Lab is an existing chess-analysis and training application. It provides a bundled game study, legal board-driven exercises, variation exploration, PGN import, human-first review, and an editable twelve-week training plan. The root [README](../../README.md) specifies those behaviors and their boundaries.

This is a **TypeScript/React browser application using Vinext and Vite**, not a Unity, Godot, Unreal, or Three.js project. The checked-in manifest includes React 19.2.8, Vinext 1.0.0-beta.6, Vite 8.2.1, Next.js 16.3.3 compatibility APIs, XState 5.32.5, and chess.js 1.4.0. Nitro produces the Netlify deployment artifact. Tests use Vitest and Testing Library. Preserve root `app/` routes, product modules under `src/`, and the `@/*` import convention. [Package manifest](../../package.json), [repository instructions](../../AGENTS.md).

Use the repository's Node 22.22.2 or 24.15.0 compatible line and integrity-pinned npm 12.0.2 through Corepack. When changing App Router contracts, read the installed version-matched Next.js documentation and then validate actual Vinext/Nitro behavior. Stock Next.js server behavior is not sufficient evidence for this deployment. [Repository instructions](../../AGENTS.md).

## Product invariants agents must preserve

**chess.js owns move legality, position reconstruction, check, and checkmate.** Generated commentary may suggest a lesson explanation, but a tactical claim must survive executable chess validation. Do not let an LLM invent a legal move, reconstruct a position from prose, or treat a copied board object as a second authority. [Project architecture](../../README.md).

Imported PGNs, notes, critical-position markers, error classifications, drills, and training state are intentionally **session-only**. They live in React memory for the open tab. The review requires the player's thoughts, at least one marked critical position, an error category, and a specific drill. Switching study modes must preserve the intended in-session state; loading another game, restoring the bundled lesson, reload, and tab close follow the documented reset rules. Do not add browser storage, accounts, uploads, analytics, external chess services, or runtime AI analysis as an incidental implementation choice. [Product contracts](../../README.md).

The public `/knowledge.json` projection describes the bounded bundled study with traceable PGN and lesson data. Imported games and training plans must never enter it. This projection demonstrates replay and exercise mechanics; it does not establish rating gains or training efficacy. [Knowledge contract](../knowledge-contract.md).

## Priority agent tasks

| Priority | Bounded task                                  | Acceptance evidence                                                                               |
| -------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1        | Diagnose a demonstrated rules or state defect | Synthetic reproducible position, legal expected result, focused regression coverage               |
| 2        | Improve review/training interaction           | Required fields, reset semantics, stable linked-review identity, no duplicate evidence record     |
| 3        | Improve board accessibility                   | Keyboard focus, candidate controls, promotion flow, status announcements, reduced-motion behavior |
| 4        | Maintain framework/dependency compatibility   | Version-matched reasoning, complete quality gate, packaged Netlify runtime checks                 |
| 5        | Refine educational content                    | Executable tactical claims, clear human reflection prompts, no unsupported effectiveness promises |

These are evaluation and maintenance candidates, not permission to redesign the application. Start with an observed issue or a specifically requested improvement. Keep model-generated alternatives small enough to assess, and preserve the human-first review sequence instead of automatically injecting engine or AI judgments before the player records their own reasoning.

## Routing and useful evidence

A balanced coding model is the initial candidate for TypeScript changes and interaction tests. Escalate complex XState transitions or App Router/Nitro integration failures with the relevant state machine, logs, current documentation, and reproduction. A visual model can help inspect responsive layouts, but DOM assertions and actual browser interaction must substantiate keyboard, focus, and accessibility claims.

Use deterministic chess tools and existing tests before model opinions when checking moves. For content work, pair an agent's proposed wording with validated positions and human review. For an integration defect, inspect the packaged runtime rather than stopping at a successful source build. Engine MCP servers have no role in this stack unless a later product decision changes the architecture; none is installed here.

## Repository evaluation pack

Use synthetic fixtures for public examples. A useful small evaluation pack covers legal promotion and branch reset; malformed or inconsistent PGN handling; critical-position reconstruction by replay ply; review completion requirements; moving an existing completed review between training weeks without duplication; preservation of in-session state; and exclusion of imported content from the public projection.

Add one keyboard-only interaction task and one packaged-runtime regression task. Ask the agent to report unavailable browser or deployment checks accurately. Keep model configuration, base commit, task, patch, test evidence, intervention time, and failures together. A generated explanation of checkmate is not evidence unless the asserted position and move sequence are validated.

## Required quality gate

The existing instructions require these commands before finishing a change:

```bash
corepack npm install-scripts ls
corepack npm run test-all
```

The complete gate includes formatting, lint, baseline/toolchain contracts, TypeScript native and compatibility checks, tests, production and full dependency audits, transitive guards, build validation, and packaged Netlify runtime tests. Do not replace it with a documentation-only shortcut. The full dependency audit currently accepts no advisory exception; do not suppress findings or force unsupported overrides to obtain a green result. [Dependency security](../dependency-security.md), [package scripts](../../package.json).

Preserve `netlify.toml`, Nitro's Netlify configuration, generated function expectations, preview indexing behavior, and the reviewed production release path. Building or smoke-testing an artifact does not authorize publishing it. [Netlify operations](../netlify-operations.md).

## Evidence status and completion

This profile records a documentation and manifest review. Dependency installation for the broader documentation work does not establish that any quality gate passed. This profile claims no new test pass, browser acceptance, deployment, productivity improvement, or model benchmark; current execution results must be attached to the actual change record.

Before publication, inspect the diff and every pushed commit. Keep public examples synthetic and exclude credentials, private source artifacts, and workstation identifiers. A completed change explains the user-visible improvement, preserves the rule and session contracts, supplies the required gate results, and identifies any remaining browser or deployment limitation without claiming it was verified.
