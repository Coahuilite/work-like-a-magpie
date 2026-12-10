# Why Two Missed Checks Chose Different Entry Points

When a solid checker still fails to stop regressions, the root cause is usually one of two wiring gaps: **the entry point changers run never invokes it**, or **it runs too late in the feedback loop**.

## Real-World Example 1: Wire an Unrun Check into Shared CI

Magpie's UI tests used a short click timeout that some pages accidentally reused for initial page navigation. An [existing static checker](https://github.com/yetone/magpie/commit/ce8b67de373fa3f23b71b816d241a18edcd5f9ad) could pinpoint offending files without launching a browser, yet routine CI skipped the UI suite and violations grew from 4 files to 24. A [follow-up change](https://github.com/yetone/magpie/commit/549813abb5d1dc279ff60c86f62a070623bd1822) wired that browser-free check into an existing Node-equipped Linux CI job while keeping the tight click timeout—what was missing was wiring, not a looser global timeout.

## Real-World Example 2: Pull a Post-Push Catch into Local Package Tests

When docs changed without rebuilding search indexes, a Node CI check caught it—but backend changers ran only Go package tests locally before pushing, leaving mainline stale five times in a row. A [later wiring change](https://github.com/yetone/magpie/commit/31dcfcc3369544f0a9f7acdb3ec02cd7cbf3c771) hooked staleness checking directly into the shared local Go test harness: editing a doc page without rebuilding now fails the outer package run and names the stale page even when the selected unit test passes.

## How to Pick the Wiring Point in Your Project

1. Feed a historical bad input through the everyday command first: if the standalone checker fails while the everyday entry passes, trace where the check or its exit code is dropped; if it fails too late, pull it closer to the changer's local command.
2. Balance local, CI, or dual wiring by trigger frequency, cost of a miss, and runtime overhead—never copy another project's timeout or threshold blindly.
3. **Verify the repair hint command itself**: On a checkout path containing spaces, running the hinted `node search-index.mjs` exited `0` in an older script while silently leaving the English search index stale. Whenever a gate error suggests a recovery command, run that exact command from the instructed directory in the failed checkout and read back fresh results from the real search consumer; swapping files by hand only proves data recovery, never the hint command.

## Commit-Message Gates (Local `commit-msg` Hook & Optional CI)

When a repository needs to block vague commit subjects or empty strict commit bodies mechanically, wire the gate ONLY **after explicit maintainer authorization** (never modify local Git hooks silently):

- **Local wiring**: Keep a pure, Git-free validator in a tracked repo path (e.g., `.githooks/commit-msg` explicitly passes staged paths—including both rename endpoints—to a zero-dependency checker) and enable it via `git config core.hooksPath .githooks`. Support fail-closed tiered validation (pure `docs`/`chore`/`style` commits without `!` whose paths are all non-strict docs/meta files require only a clear Conventional subject; other strict commits require a Conventional subject, a blank line after it, and a nonempty body). System commits (`Merge`, `Revert`) pass automatically; `fixup!`/`squash!` belong only on temporary branches and must be rewritten before mainline.
- **Judgment boundary**: A general gate checks objective structure only; it does not force four sections or meaningless filler, or certify semantic sufficiency by headings, keywords, or body length. Follow the target repo’s explicitly required format. Mechanical acceptance does not replace independent review of the commit memory’s semantic obligations.
- **Optional CI backstop**: Multi-contributor repos can invoke the same checker in PR checks to catch local `--no-verify` bypasses.
- **Four-run proof**: Good run passes with exit 0; bad run (vague subject, strict-path disguise under `docs:`, or empty strict body) exits 1 naming the defect; bypass run (`--no-verify` or unset `hooksPath`) lets the bad message pass; recovery run restores wiring and passes the good message with exit 0.

## Graduating Repeatable Stub Blind Spots into Permanent Probes

When routine verification repeatedly hits the same missing real entry point—or offline mock/stub tests stay green (`2000/2000`) while real runtime fails—build one minimal repeatable probe as a dedicated gate rather than inflating mock assertions:

1. **Cross the real boundary**: A headless/CLI probe counts ONLY when it exercises the actual adapter, parser, serialization, or runtime boundary where the incident occurred (not a synthetic stub that bypasses it).
2. **Prove it fails on the broken real path**: Disable the real branch or inject the historical bad case and confirm the probe exits non-zero with a clear diagnostic, then recover to exit 0.
3. **Keep Day-0 separate**: Do NOT turn this gate into a greenfield onboarding guide; brand-new repos without regressions should establish one key real user path via project onboarding docs first, and promote probes here once a repeatable failure class needs permanent blocking.

## Additional Gate & Outlet Discipline (Preserved Rules)

- **Derived artifacts & cross-project claims**: Never hand-edit generated derived artifacts (edit only sources so staleness checks fail until rebuilt). Claiming cross-project validity requires real positive/negative runs on an independent repo—never copy thresholds blindly.
- **Private checks & pre-publication safety**: Private-sample verification requires separate clearance in an isolated environment. Read-only pre-publication reviews MUST NOT generate artifacts or run canaries; authorized canary tests MUST NEVER trigger real publication, MUST report offending location and fix without echoing the secret, and recovery MUST produce a readable valid artifact from the same entry.
