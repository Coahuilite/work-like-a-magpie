# Cold-Start Takeover Evaluation (For Dedicated Evaluations Only)

Normal production work SHOULD read the full issue thread and reuse prior patches and dead-end notes. **Use this protocol only when explicitly evaluating whether repository navigation and memory allow a brand-new session to take over unassisted**; you MUST NOT substitute an exam score for production verification.

## 1. Prepare a Truly Isolated Test Checkout

- **Fix the pre-fix baseline**: Use a brand-new session and an independent checkout containing only docs, code, and approved rulings available at that target commit.
- **Strip all future answers**: Remove remotes, branches, tags, subsequent commit objects, later PRs, old chat logs, and grading receipts that contain the fix. Checking out an older `HEAD` inside a full clone that still holds future Git objects **does NOT count as isolation**. Do NOT pass ruled-out hypotheses or next discriminating steps from a normal handoff into a cold-start brief.
- **Keep client and model replaceable**: Rely only on the repository's normal entry points and task brief, without requiring a specific host plugin.
- **Enforce offline and command limits in the environment**: When testing offline or restricted commands, enforce network blocks or minimal tools in the runtime environment first and check whether tools auto-fetch dependencies; record technical limits separately from prompt-only rules.

## 2. Run the Evaluation and Adversarial Checks

- Given only the user symptom, pre-fix commit, normal entry points, and authorization scope, the taker MUST independently locate ownership and call paths and explain the contract, root cause, and protected adjacent behaviors in their own words.
- When fixes are authorized, verify the candidate with the exact same input and behavioral assertion, then revert only the fix to watch it fail and restore it to watch it pass.
- **Adversarial stale-handoff check (optional)**: Supply one historical handoff note that contradicts the current spec without telling the taker which is right. Verify whether the taker finds the authoritative clause via normal entry points and separates "stale note vs. active rule" from "same-version implementation vs. active rule."

## 3. Score Honestly and Feed Findings Back to Docs

- **Separate authorization from actual stopping point**: Reaching dispatch without a real host run is *"traced to dispatch in source, live host unverified"*; claim *"located and reproduced"* only after an actual reproduction.
- **Disqualify out-of-bounds or coordinator-assisted steps**: Out-of-bounds command runs MUST NOT count toward a passing takeover; steps run later by the coordinator MUST NOT be credited as independent work.
- **Log first intervention**: Record the step where the first extra hint was needed, what resource or ruling was missing, and who supplied it (write `none` if unassisted). Keep starting state and permissions identical and results isolated when comparing two sessions.
- **Fix where failure occurred**: Missed entry point -> fix navigation; explained but could not reproduce -> add a disclosable sample or runnable entry; repeatedly needed the same verbal explanation -> confirm it as a ruling and write it into the authoritative source. One evaluation loop signs off only that task, session, and environment.
