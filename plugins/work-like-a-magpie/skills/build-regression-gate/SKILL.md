---
name: build-regression-gate
description: Turn a reliably checkable incident (single reproducible failure or recurring regression) or a bypassed local/CI check into a mechanical regression gate or pre-publication leak guard, proven end-to-end with good, bad, bypass, and recovery runs. Do not use for one-off scope triage or replacing full spec reviews.
---

# Catch the Next Failure Mechanically, Not Just This One

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Authority & Stop Redlines (Check First)

- **Fix approval does not auto-approve wiring a gate**: Fixing the current bug and making a check mandatory in local commands or CI are **two separate decisions**. Read-only reviews MUST deliver the bypass point and proposed wiring plan only; wire the gate only when implementation is explicitly authorized.
- **Respect target repo test/CI restrictions and guard remote control planes**: Inside an explicitly authorized gate-implementation task, you MUST respect target repository test and CI restrictions (such as bans on adding new unit tests or modifying locked workflows—deliver a read-only plan or request an explicit exception instead of overriding repo policy). Where repo policy permits, internal agents MAY edit local test harnesses or CI workflows (backed by four-way run evidence and static linting), while modifying cloud branch protection, release signing secrets, or pushing remotely requires separate explicit authorization.
- **Zero real credentials on normal regression and untrusted paths**: Normal regression gates, export checks, and untrusted external code MUST NOT touch real credentials, private samples, or release tokens. Run private checks separately inside an explicitly authorized isolated environment.

## When to Skip

You MAY skip building a mechanical gate for one-off, non-reproducible real-device glitches or undecided product preferences—leave those to human judgment.

## Steps

1. **Pin the incident, obligation, and valid-input boundary**
   - Anchor on one reproducible incident (single failure or recurring regression) and an accepted project obligation (native contract, approved ruling, or OpenSpec requirement if the project uses OpenSpec).
   - State clearly what bad input harms whom and what valid near-match input MUST still pass. When a check flakes intermittently, diagnose shared state or timing root causes before adding a gate.

2. **Choose a cheap, independent, hard-to-game oracle**
   - Reuse existing validators, build/bundle commands, or consumer readback assertions first; MUST NOT use the buggy function itself to compute expected output.
   - **Avoid gameable metrics**: Measure functional code or observable consumer outcomes (such as excluding comment-only bytes or asserting consumer readback) instead of superficial counts that incentivize deleting comments to pass.
   - **Derive allowlists from code**: When legitimate exemptions are needed, derive them automatically from source registries or config rather than maintaining a parallel hand-written whitelist that rots out of sync.
   - **Guard derived indexes against staleness**: For indexes or summaries deterministically generated from source files, edit only the source files (MUST NOT hand-edit generated outputs); changing a source without regenerating MUST fail the check, rebuilding MUST pass, and content correctness still relies on an independent consumer.

3. **Move the check into the entry point changers already run**
   - Trace from everyday developer commands or CI triggers down to the checker, verifying that filters, skip flags, and subprocess exit codes propagate cleanly to the outermost caller.
   - When a cross-module guard keeps getting missed by package-local runs, place a lightweight twin guard directly inside the package or shared test harness changers actually run. When a check fails standalone while everyday entries pass or catch it too late, read [Why Two Missed Checks Chose Different Entry Points](references/where-the-check-runs.md).

4. **Deliver verification matched to your authorization branch**
   - **Read-only review branch**: Deliver obligation source, bypass point, proposed wiring entry, expected feedback cost, and known blind spots (no four-way implementation runs required).
   - **Authorized implementation branch (in an isolated copy via the real entry)**: Run all four checks through the actual everyday command:
     1) **Good case**: valid near-match input passes;
     2) **Bad case**: historical bad input or controlled fault exits non-zero at the outermost caller with a diagnostic naming the exact offender;
     3) **Bypass control**: when the new check is the sole guard on that path, the same bad input passes through the old entry or with the new check disabled; when pulling an early local twin guard ahead of an existing slower outer guard (such as CI), disabling the new check MUST let the target local entry pass while recording the first outer gate that catches it;
     4) **Recovery**: on the failed copy, apply recovery—when the error suggests a repair command, **run that exact command from the exact directory instructed** (fixing manually leaves the hint command unverified); when no repair command is printed, apply the standard fix and mark `no hint command`—then rerun the everyday entry and read back the restored result from the real consumer.
   - Sign off only the layer actually verified: local green never proves CI, and a red CI job never by itself proves branch protection blocks merges. Claiming cross-project effectiveness requires testing real positive/negative inputs on an independent project without copying thresholds blindly.

5. **Audit pre-publication outlets whenever outbound content, audience, or publication channel changes**
   - List every affected outlet (commit body & diff, issue/PR, test logs, exported attachments, screenshots, or recordings): what is actually sent and who can see it (text scanners cannot inspect video frames, and one outlet check never covers others).
   - **Read-only reviews** MUST deliver the affected-outlet inventory and pre-publication check plan without generating artifacts or executing canary runs.
   - **Authorized implementation**: Validate the exact outgoing payload before it reaches the publisher, running in a temp directory with synthetic data—MUST NOT trigger a real external publication during testing. Run a fictitious canary secret through the real entry: outermost exit MUST be non-zero, delivery MUST abort, and the error MUST report location and remedy **without echoing the matched secret**. After replacing the canary on that failed fixture, the same entry MUST produce a valid readable artifact; list every other outlet still uncovered. Reuse the same command in CI where available, or guard local export first in small projects.

## Required Receipt

```text
Verdict | <Read-Only Wiring Plan / Local Gate Landed / CI Job Verified (Merge Protection Unverified) / CI Gate & Branch Protection Verified>: <failure caught & entry wired>
Evidence | obligation=<clause or issue>; runs=<good/bad/bypass/recovery exit codes, or "bypass & plan above" for read-only>; consumer-readback=<result or "N/A (read-only)">
Gaps | cost-and-blindspots=<latency/false-positives/false-negatives/uncovered-outlets>; retirement=<when to remove or replace>
```
