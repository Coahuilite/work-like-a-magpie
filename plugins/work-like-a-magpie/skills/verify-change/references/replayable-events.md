# Replace Content While Preserving Bug-Triggering Relationships

When a bug only reproduces on private logs, customer payloads, real paths, or credentials, sharing raw files leaks secrets—yet rewriting a "clean fake sample" often washes away the exact structural quirk that triggered the bug.

## Real-World Example: 287 Redacted Records Reproducing Export Misattribution

On Magpie [issue #2284](https://github.com/yetone/magpie/issues/2284), the reporter condensed two real desktop turns into 287 redacted records—replacing all message text, file paths, arguments, results, and real IDs while keeping event order, message types, missing fields, and echo links between native events and raw messages. Running that exact redacted input through the production export pipeline reproduced the bug: the old version attached older replies to multiple responses, while the fix emitted each of the 8 actual replies once. The deciding proof was consumer export attribution and counts, not surface resemblance to private text.

## General Relationship-Preserving Redaction Rules

- **Keep referential identity consistent**: Suppose turn 1 emits a tool call -> receives an echo of that call -> returns the tool result -> ends turn 1 -> starts turn 2. Where the original call ID matched across the first three events, replace all three with `call-A`; use `call-B` for a new call in turn 2. Use the same placeholder text for a message and its echo.
- **Do not clean away structural defects**: You MUST NOT deduplicate, reorder events, or backfill originally absent fields with empty strings or `null`—doing so can silently hide the bug you need to reproduce.
- **Guard passing stdout and exported artifacts too**: Check not only error logs and assertion diffs, but also normal passing stdout and generated export files for leaked business text, local paths, or credentials.

## Verification Standard

Run the same disclosable redacted input through the real consumer on both old and candidate versions (e.g., *"Does the result still attach to `call-A`? Does turn 2 pull in turn 1's reply?"*). Mark `publicly reproducible` only when **old fails and candidate passes** (reproducibility does not by itself authorize public release). Keep every replacement mapping table, raw event log, and real identity strictly on the authorized local machine—MUST NOT attach them to receipts.
