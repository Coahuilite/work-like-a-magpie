---
name: build-regression-gate
description: Turn a reproducible failure, recurring regression, repeatable stub/missing-probe gap, or bypassed check into a mechanical regression gate or pre-publication leak guard with 4-way proof. Not for scoping, Day-0 onboarding, or spec reviews.
---

# Stop the Next Regression, Not Just This One

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Fix != gate-wiring approval**: Wiring a mandatory local/CI gate requires separate authorization. Read-only reviews MUST deliver miss points and plans only (within write scope, isolated-copy tests proceed without asking).
- **Respect repo limits & remote control plane**: Obey no-new-test or locked-workflow bans (deliver a plan or request exemption). Remote branch protection, signing keys, and pushes MUST have separate authorization.
- **Zero real credentials**: Ordinary gates, export checks, and untrusted code MUST NOT touch real secrets or private samples; never echo matched canary secrets.

## When to Skip

Non-reproducible host glitches or unadjudicated product preferences MAY skip mechanical gates.

## Steps

1. **Pin incident & pass boundary**: Anchor a reproducible failure or recurring gap to an existing obligation; state what bad input fails and what legal near-match MUST pass (fix flakiness first).
2. **Pick a hard-to-game judge**: Reuse validators or consumer readbacks (MUST NOT self-generate expected values); measure functional/consumer outputs, derive whitelists from source, and fail on stale derived indexes.
3. **Wire where changers run**: Trace command/CI filters and exit propagation; pull late checks earlier or graduate repeatable stub blind spots into minimal real/headless gates via [where-the-check-runs.md](references/where-the-check-runs.md).
4. **Verify by branch**: *Read-only*: deliver obligation, miss point, wiring plan, cost, blind spots. *Authorized* (isolated copy via real entry): run **4-way proof** — **Good** passes; **Bad** exits non-zero naming the defect; **Bypass** passes when disabled (note first outer guard for twin local guards); **Recovery** runs any hinted command verbatim (else standard fix + `no hint`) plus consumer readback. Sign only tested layers.
5. **Check pre-pub outlets**: When outbound content, audience, or channel changes, audit all outlets (diff, PR, logs, archives, media); authorized runs test a synthetic canary secret in a temp dir (non-zero, aborts, no echo; same-fixture clean recovery) and list uncovered outlets.

## Receipt

Summarize in plain language, ending with:

```text
Verdict | <Read-Only / Local Gate / CI Verified / CI & Protection>: <defect & entry>
Scope | obligation=<clause/issue>; entry=<command/workflow>
Proof | four_way=<good/bad/bypass/recovery exits/"read-only">; readback=<result/"N/A">
Gaps | cost_blindspots=<latency/uncovered>; retire_when=<condition>
```
