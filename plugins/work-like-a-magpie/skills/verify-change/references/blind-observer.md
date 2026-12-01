# Two-Session Blind Observer Protocol (Use Only for High-Risk Disputes or Audits)

Routine changes use single-session `run + break-on-purpose + non-blind label`. **Escalate to this two-role protocol only when a change carries high risk, involves a serious spec-drift dispute, or requires breaking same-author confirmation bias (where one session controls both implementation and assertions).**

## 1. Coordinator vs. Observer Split

- **Coordinator (authority side)**: Separately compiles baseline commitments, approved target behavior, triggers, side effects, and adjacent invariants. **Do not share spec clauses, author conclusions, rubrics, or historical answers with the observer before receiving the sealed observation record.**
- **Observer (blind side)**: Uses a fresh history-free session and an isolated directory, receiving only the candidate version, runtime environment, real entry points, task scope, and permitted inputs. The observer **records behavior only and stops immediately after returning the record**—never searching for specs, issue rulings, or prior answers.

## 2. Sealed Observation and Contamination Labeling

- The observer exercises triggering inputs, valid non-triggering inputs, and failure inputs through real entry points, recording actual outputs and side effects in their own words while separating `observed-run`, `source-inferred`, and `untested`.
- Enforce disclosure boundaries from the first handback: omit private raw text, private paths, and leaking diffs/outputs whenever the recipient is not cleared for originals.
- **Mark the exact point of contamination**: If reading candidate code comments or symbol names reveals the intended fix or expected outcome, record the exact step where you became informed and what you learned. Keep earlier entries as blind observation and label subsequent clue-dependent checks `Informed Review`. A session that knew the answer from the start can only perform non-blind review; assign an uninformed session when independent blind sign-off is required.

## 3. Unseal and Compare Twice

Only after receiving the sealed observation record does the coordinator (or comparator) open baseline commitments and approved targets to run the two-way comparison (`vs. baseline` and `vs. approved target`). When staged rulings matter, unseal baseline commitments first and later approved change decisions second so retired behavior is never misclassified as a regression, then finalize using the main skill's four-way disposition table.
