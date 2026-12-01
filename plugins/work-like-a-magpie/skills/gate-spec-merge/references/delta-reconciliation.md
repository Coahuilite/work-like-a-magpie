# Bidirectional Spec-Delta Reconciliation Rules

Use this reference during Step 4 and Step 5 of the spec-merge gate to classify every item objectively and prevent blind-audit bloat.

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

## 2. Mandatory `HOLD` Triggers

Issue `HOLD` immediately if ANY of the following holds:

1. One or more items fall into `Missing Impl`, `Unapproved Extra / Regression`, `Conflict`, or `Undetermined`.
2. A required verification surface is `Untested` with no written maintainer waiver.
3. Any protected adjacent invariant changed behavior or suffered unapproved regression.
4. Any of the six contract categories (**defaults, billing/cost, compatibility, success semantics, deletion behavior, irreversible user migrations**) changed without a written approval reference.
5. `Spec₀` moved on mainline since Step 1 sealing (rebase `ΔSpec` and re-reconcile before archiving).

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
