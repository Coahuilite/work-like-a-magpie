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

When a repository needs to block vague commit subjects or incomplete four-section commit bodies mechanically, wire the gate ONLY **after explicit maintainer authorization** (never modify local Git hooks silently):

- **Local wiring**: Keep the validator in a tracked repo path (e.g., `.githooks/commit-msg` invoking a zero-dependency checker) and enable it via `git config core.hooksPath .githooks`; automatically pass standard system commits (`Merge`, `Revert`, `fixup!`, `squash!`, `amend!`).
- **Optional CI backstop**: Multi-contributor repos can invoke the same checker in PR checks to catch local `--no-verify` bypasses.
- **Four-run proof**: Good run (valid subject + four non-empty sections) exits 0; bad run (vague subject or missing/empty section) exits 1 naming the defect; bypass run (unset `hooksPath` or `--no-verify` lets the bad message pass, proving the gate itself blocked it); recovery run restores wiring and passes the good message with exit 0.
