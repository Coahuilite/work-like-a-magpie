# Why a Passing Fix Was Still Rejected

A previously failing assertion turning green proves only that the reported bug was fixed; it does not prove everyday normal paths escaped hidden overhead such as full-file re-reads, cache invalidation storms, or allocation spikes.

## Real-World Example: Correct Output, Rejected for Idle Re-Read Cost

In Magpie's [cache review on PR #1328](https://github.com/yetone/magpie/pull/1328#issuecomment-6063617478), verification answered two separate questions:

1. **Does the assertion actually catch the old bug?** Keeping the observation hook and swapping back only the old `unchanged` check caused `TestUsageSameTickRewriteIsNotCached` to fail on a same-tick log rewrite (reading stale usage `10` instead of `73`); restoring the candidate passed—confirming correctness.
2. **Did normal append-only reading get more expensive?** Following real wall-clock order—reading an existing 4,000-line log, appending and reading immediately, then reading again after the file stayed unchanged and idle—the first candidate re-scanned the entire history on the idle read, bumping the index version and invalidating summary and pagination caches with massive extra allocations. Despite returning the right numbers, the PR was sent back for revision.

## Minimal Check in Your Project

1. Keep the original failing assertion unchanged and complete `old-red -> candidate-green -> revert-fix-red -> restore-green`.
2. Pick one **high-frequency normal path** sharing the same cache, index, or reader, and trigger the condition that could cause extra work (idle re-read, incremental append, repeated polling).
3. Measure the workload signal that actually matters (bytes read, cache hits/invalidations, allocations, latency) rather than signing off solely because two return values match.
4. Whether to reject and where to set the threshold depend on the target project's own commitments and workload; the line count and idle duration above illustrate the method, not universal limits.
