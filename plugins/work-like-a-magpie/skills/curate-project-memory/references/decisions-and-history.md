# Where Current Rationale, Incidents, and Approved Decisions Belong

## Current Rationale vs. Past Decisions

Each time Magpie bumped a migrated plugin's minimum version, agents prepended the new reason onto the same comment until several comments ballooned to tens of kilobytes, forcing reviewers to dig through walls of history just to see the current change. The [comment cleanup commit](https://github.com/yetone/magpie/commit/73f620c68286b3e17e54f1ac3e8feac7a5ed2a07) reduced each comment to *"why this current minimum version is set"* without altering the values, leaving full version history intact in Git.

When reviewing your diff, ask two questions: Did the value or contract actually change? Is the rationale supporting the current value still readable? Replace the current reason on the next bump; trace earlier trade-offs with `git log -L <start>,<end>:<file>`. Only preserve historical context inline if the project lacks accessible version history.

## From Postmortems to Rules

Magpie's [lesson promotion commit](https://github.com/yetone/magpie/commit/8731dd9f386f8ab4e0c02c41e804df00bcf25ec9) graduated four engineering patterns that recurred across three distinct review days into code standards (such as checking sibling branches during every fix). Those three distinct dates were a threshold for consolidating existing engineering safeguards—**never a vote count for altering product commitments**.

Always keep three artifacts distinct in project memory:
- **Incident record**: e.g., an export run missed reading migrated accounts;
- **Maintainer ruling**: the maintainer explicitly decided both legacy and migrated accounts must be read;
- **Active contract**: the outward delivery guarantee produced by that ruling.

Recurring misses justify tightening checks or gates protecting the active contract (with separate gate-wiring authorization where required). Proposing instead that *"failing to read migrated accounts still counts as successful delivery"* alters success semantics—no number of incident records can replace fresh written maintainer approval.

## Private Measurements That Can Only Be Audited

Magpie's [privacy threshold decision](https://github.com/yetone/magpie/commit/e96a8d2d400ae6328b7d7b60d39c9dcc7001cf61) recorded local maintainer observations across 2,000 real sessions plus labeled samples: raising the model threshold cut false positives but missed redacting real names, so the default threshold was kept. The commit captured model version, sample scope, comparison method, and trade-off—readers without the private transcripts can audit the reasoning, but cannot independently recompute the numbers.

For similar private measurements, commit only the minimum auditable record: exact version and method, disclosable sample scope and summary metrics, the decision made, and an explicit note that independent recomputation is impossible without the private raw data. You MUST NOT attach per-person records or local private file paths, and MUST NOT copy another project's threshold as your own default.

## Ownership, Lesson Entries & Handoff Intake (Preserved Rules)

- **Ownership & stale memory**: An approver or recent committer is not automatically the current owner (mark unknown if unverified). When personal memory or old chats conflict with project files at the target version, explicitly name the superseded claim alongside the active clause and version.
- **Lesson carrier & entry fields**: If the target repo has no lessons file yet, keep notes in issues/existing docs first—creating a new lessons file requires authorization. Each appended lesson entry MUST record applicability conditions, prior incident commit/issue reference, and `Seen` count.
- **Handoff receiver verification**: Marking 5 `Sent Handoff` slots records only what the sender delivered; the receiving session MUST independently inspect files, run commands, and record what it actually received and ran (`Received / Used`).
