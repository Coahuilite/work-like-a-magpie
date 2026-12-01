# External Intake Triage (Use Only for Repos Accepting External Code)

Use this reference only for projects that receive external contributor code. Solo private repositories with no external submissions do not need these community moderation rules.

**Core principle**: Whether to keep PRs open or restrict external PR intake is strictly the repository maintainer's choice. Security checks follow **code origin (not authored internally)**, never the submission channel—external PRs, diffs or branches posted in issues, and third-party scripts or plugins all pass through the exact same source gate.

## 1. Harm-First Check Before Running Code

Read the full diff first. If any change **reaches past the stated goal** into any of the five categories below, pause review immediately and wait for maintainer clearance. You MUST NOT run untrusted code on a machine with real accounts, live configs, or release credentials before explicit execution clearance:

1. Build, CI, release, or public-site paths (such as `.github/`, release/publish scripts, `Dockerfile`, or `site/`) outside the issue's explicit scope.
2. New network destinations, outbound telemetry, or sending tokens, cookies, credentials, or local files to a new endpoint.
3. Reading or writing credential stores, system keychains, or other tools' config files not required by the stated goal.
4. Unapproved new dependencies, dependency source replacements, install-time scripts, opaque binaries, minified/encoded blobs, or runtime code assembly.
5. Relay, reseller, or affiliate links, or previously rejected third-party vendors.

Note: Triggering a harm check means **pause for maintainer review**, not permanent rejection—once cleared for review, normal verification proceeds in an approved isolated environment (clearance to continue review does NOT authorize running on a machine holding real credentials).

## 2. Optional Triage Rules to Cut Repetitive Noise

If a repository faces high-volume, low-signal external submissions, the maintainer MAY adopt these policies explicitly at the project level:

- **Close unreviewed**: Attempts to reverse a settled maintainer decision, unchanged resubmissions with no new evidence, or rapid bursts of near-duplicate PRs.
- **Port issue patches before rewriting**: If a maintainer restricts external PRs and accepts community patches in issues, inspect attached diffs or branches first, apply harm checks and verification, and preserve attribution (such as `Co-authored-by`) when porting.
- **Author risk tiers and ban boundary**: A project MAY maintain lightweight review tiers (e.g., standard review, extra care, watched list). If banning a contributor account is considered, an agent MAY only propose it with objective records—**the human maintainer MUST make the final ban decision**.
