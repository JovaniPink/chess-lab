# Dependency security

The application runtime dependency graph must pass `corepack npm run audit:production` and
`corepack npm run security:transitive-guards`. The full graph must pass
`corepack npm run audit:dependencies`, which executes npm's complete JSON audit and accepts only the
exact exception below. A new, changed or fixed advisory fails the gate and requires either a real
update or a fresh, documented decision recorded below with its exact causal path. The raw npm exit
behavior remains available through `corepack npm run audit:raw`.

## Time-bounded development exceptions

Approved by the owner on 2026-12-04 and renewed on 2026-12-23 (D6(d) Option A), against npm 12.0.2,
`vinext@1.0.0-beta.6`, and Netlify CLI 27.20.1. Expires 2027-02-21 (60-day review window), after
which the audit fails until this is reviewed again.

| Package                       | Development-only path               | Why it has no compatible fix                                                          |
| ----------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------- |
| `minimatch@10.2.6` (moderate) | `netlify-cli` build tooling, `glob` | Fixed in `minimatch` 11; the parents require 10.                                      |
| `satori` (moderate)           | `vinext` -> `@vercel/og`            | Patched `vinext` releases use `@vercel/og@1.0.3`, which crashes the production build. |

The other listed packages are the parents of these two. `scripts/audit-dependencies.mjs` holds the
exact advisory IDs and requires every affected package to stay development-only in the lockfile. The
production audit reports no advisories.

The previous `extract-zip@2.0.1` exception (`GHSA-jmr9-qjv8-65gv`, and the later
`GHSA-7pqw-9j4j-h8q3`) is retired. Netlify CLI 27.8.1 selects `@netlify/dev@5.1.2` and
`@netlify/functions-dev@2.0.7`, which unpacks archives with `yauzl` and no longer depends on
`extract-zip`. The same update moves `@netlify/build`, `@netlify/zip-it-and-ship-it`, and
`@netlify/functions-utils` onto a fixed `toml` range. The transitive guard rejects any lockfile
path to `extract-zip` or `image-size` and requires the Netlify 27.8 toolchain minimums.

`browserslist`, `js-yaml`, and `fflate` are locked at fixed versions within their declared
transitive ranges.

`sharp@0.35.5` is enforced through npm overrides because Netlify Images 2.0.1 still installs IPX
3.1.1 with a `^0.34.3` range, and 0.35.5 is the first release outside `GHSA-rgj7-g3m4-5g8c` and `GHSA-wq5f-xc86-pv6w`. The
canonical tests and packaged Netlify artifact tests validate the override; remove it after Netlify
Images adopts IPX 4 or another fixed Sharp range.

`tar@8.1.0` and `glob@14.0.9` are enforced through version-scoped npm overrides. Netlify CLI
27.20.1 still requires `tar` 7 through `@netlify/edge-bundler@16.2.0` and `@mapbox/node-pre-gyp@2.0.3`,
and `glob` 13 through `@fastify/static@10.1.3` and `@vercel/nft@1.3.1`. Advisories published after
the 2026-12-04 review (`GHSA-343g-5v7x-x325`, `GHSA-5qxq-cgm8-6j7r`, `GHSA-9239-v992-p74f` for `tar`;
`GHSA-c6wh-w8c3-cv3g` for `glob`) changed both exceptions, so they are retired in favor of the fixed
releases, matching the `tar` override already used in measured-studios-site. Each override is pinned to
its parent's exact version, so a parent update drops it and forces a fresh review. Both paths are
development-only Netlify tooling; the canonical tests, build and audits validate the change.

Recheck whenever Netlify CLI, `@netlify/dev`, `@netlify/functions-dev`, Netlify Images, or the npm
advisory report changes.
