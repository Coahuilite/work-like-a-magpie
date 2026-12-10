# Bidirectional Spec-Delta Reconciliation Rules

Use this reference across the spec-merge gate to classify every item objectively and enforce mode, round, and archive rules.

## 0. `Spec₀` Admission Filter (Entry & `HOLD` Gate)

Keep `Spec₀` and `ΔSpec` narrow and sharp at external boundaries:

- **Admitted (changes trigger the spec-merge gate)**:
  1. **External seams**: user/downstream-observable inputs/outputs, CLI/API protocols, persisted schemas, and core external behaviors;
  2. **Six high-risk contract redlines**: defaults, billing/cost, compatibility, success semantics, deletion behavior, and user-irreversible migration;
  3. **System hard invariants**: architectural layering/isolation boundaries, security & privacy blocking baselines, unreachability of illegal states, and quantified hard performance/resource baselines.
- **Banned from `Spec₀` (belongs to routine code/fast-lane autonomy; MUST NOT force `HOLD` when external seams and invariants hold)**:
  1. Concrete file paths (unless the path itself is a public external interface), internal class/private function signatures, code snippets, internal data structures, and cache implementations;
  2. Internal library choices that do not alter external contracts;
  3. Temporary execution plans (`Plan` / `Tasks`) and local parameter, layout, or wording tweaks.

## 1. Bidirectional Classification Matrix (`ΔSpec` vs. `ΔObs`)

Unseal `Spec₀` first, then `ΔSpec`, only **after** `ΔObs` is locked. Classify every behavioral item into one of seven buckets:

| Bucket | Meaning | Required Disposition |
|---|---|---|
| `Matched` | Approved in `ΔSpec` and independently confirmed in `ΔObs` with matching observable behavior. | Closed (counts toward `READY`). |
| `ΔSpec \ ΔObs [Missing Impl]` | Approved in `ΔSpec`, exercised in `ΔObs`, and candidate still exhibits old or broken behavior. | **MUST `HOLD`** — fix implementation and re-run blind observation. |
| `ΔSpec \ ΔObs [Untested]` | Approved in `ΔSpec`, but the observer could not run or reach the triggering surface/environment. | **MUST `HOLD`** if required for sign-off; close gap in a runnable environment or obtain a written maintainer scope waiver (recorded with its approval ID). |
| `ΔObs \ ΔSpec [Baseline / Other Ruling]` | Observed in `ΔObs` and absent from this `ΔSpec`, but traced to unchanged `Spec₀` or a separate written ruling. | Record provenance pointer; does NOT block `READY`. |
| `ΔObs \ ΔSpec [Unapproved Extra / Regression]` | Observed change in `ΔObs` not backed by `ΔSpec`, `Spec₀`, or another written ruling—including silent behavior drift or contract changes. | **MUST `HOLD`** — either revert the unapproved change or obtain fresh written maintainer approval before updating `ΔSpec`. |
| `Conflict` | `ΔObs` directly contradicts an approved `ΔSpec` requirement or breaks a protected adjacent invariant. | **MUST `HOLD`** — resolve conflict and re-verify. |
| `Undetermined` | Evidence is non-comparable (mismatched inputs/versions), two authorities conflict, or contamination broke independence on a disputed clause. | **MUST `HOLD`** — re-run with clean inputs/session or escalate authority conflict to maintainer. |

**Single-bucket precedence (avoid double-counting)**: If an item fits more than one bucket, assign the highest-severity bucket in this order: `Conflict` > `ΔSpec \ ΔObs [Missing Impl]` > `ΔSpec \ ΔObs [Untested]` > `ΔObs \ ΔSpec [Unapproved Extra / Regression]` > `Undetermined` > `Matched` / `Baseline`.

## 2. Mandatory `HOLD` Triggers, Severity Triage & 3-Round Ceiling

Issue `HOLD` immediately if ANY behavioral defect holds (NEVER waive a behavioral defect under a minor/non-blocking label):

1. One or more items fall into `Missing Impl`, `Unapproved Extra / Regression`, `Conflict`, or `Undetermined`.
2. A required verification surface is `Untested` with no written maintainer waiver.
3. Any protected adjacent invariant changed behavior, suffered regression, or suffered a bilingual polarity/double-negation flip.
4. Any of the six contract categories (**defaults, billing/cost, compatibility, success semantics, deletion behavior, irreversible user migrations**) changed without a written approval reference.
5. `Spec₀` moved on mainline since pre-edit sealing, candidate SHA changed after `READY`, or main working tree has unrelated edits (rebase `ΔSpec` and re-reconcile before archiving).

- **Non-blocking backlog**: Pure wording polish that does not alter agent behavior, triggers, or obligations does NOT force `HOLD`; log it for follow-up.
- **No out-of-`ΔSpec` fixes during `HOLD`**: Fixing a `HOLD` MUST NOT invent new rules outside sealed `ΔSpec`. If scope truly needs to expand, seal `ΔSpec@rev+1` first.
- **3-round hard ceiling**: A single change runs at most **3 blind review rounds**. If Round 3 still fails to close, stop and diagnose the root cause (usually scope creep or ambiguous spec structure); MUST NOT auto-promote to `READY`.

## 2.5 Lightweight Clarification vs. Full Spec Gate & Pre-Bound Archive Auth

- **Lightweight Clarification**: Permitted ONLY when trigger conditions, mandatory read paths, and all existing obligations stay unchanged; still runs 1-pass history-free bilingual blind cross-read and bidirectional reconciliation.
- **Full Spec Gate**: Mandatory for ANY cross-entry relocation (such as slimming a main spec and moving clauses into `references/`), batch compression, redline/6-contract/isolation edit, or whenever classification is uncertain.
- **Pre-Bound Conditional Archive Authorization**: Maintainers MAY grant upfront local archive authorization bound strictly to `(Spec₀@ver, ΔSpec@rev, target branch)`. On `READY`, execute the local merge in two ordered checks: **before writing**, verify (1) candidate SHA unchanged since `READY`, (2) `Spec₀@ver` unmoved, and (3) main working tree clean of unrelated edits (if unrelated edits exist, return to `HOLD` and MUST NOT self-clean or revert them); **after writing**, run (4) consumer readback—if readback fails, return to `HOLD` and MUST NOT mark `MERGED`.
- **Pre-edit seal, fallback & contamination details**: When sealing `ΔSpec`, explicitly exclude unapproved drafts, number approved items by observable behavior (`D1..Dn`), and list protected adjacent invariants. If heavy repo constraints prevent using a `delta/<topic>` worktree, record the fallback workspace and reason in the receipt. If the blind observer encounters an intent clue mid-run, log the exact contamination step and downgrade subsequent clue-dependent checks to `Informed Review`.
- **Pre-blind preflight & tool examples**: Before invoking the blind observer, run cross-OS/line-ending tests plus a cheap bilingual/self-consistency check so blind review targets **1-pass closure** (reserve the 3-round cap for genuine circuit-breaking). Always build blind snapshots in a fresh stripped copy (never hand over a `.git` worktree file); for example, diff with `git -c core.autocrlf=false diff --no-index` (treating exit `1` as normal diff) and keep external non-interactive CLI `-o` summary files separate from the full observer report path.

## 3. Partial Merge Conditions

Partial merging of a multi-item `ΔSpec` is permitted ONLY when ALL three conditions hold:

1. Each sub-delta has its own explicit written approval (no bundled blanket approval).
2. Each sub-delta is independently deliverable and verifiable without half-implemented dependencies.
3. Remaining deferred items stay explicitly excluded and protected as unchanged adjacent invariants.

## 4. `<= 3` Main Agent Topology Mapping

Separate **logical powers** without spawning one permanent agent per workflow step:

| Mode | Active Sessions (+ Human Maintainer) | Role Allocation |
|---|---|---|
| **Default 2-Session** | `Main Agent` + `1 Ephemeral Blind Observer` | Main Agent holds the `knows Spec₀ + ΔSpec` boundary (Seal -> Implement -> Blind Package -> Unseal & Reconcile -> Archive if authorized). Observer starts history-free, inspects only the blind package, emits `ΔObs`, and exits immediately. |
| **Max 3-Session** | `Coordinator/Reconciler` + `Implementer` + `1 Ephemeral Blind Observer` | Use only when implementation is large enough to justify separating authoring from coordination. Coordinator still owns Seal, Dispatch, Reconcile, and Archive; Observer remains single-use and ephemeral. |

Do NOT spawn separate permanent agents for Sealer, Dispatcher, Reconciler, or Archiver: sequential steps sharing the same information boundary add latency and drift without adding independence.
