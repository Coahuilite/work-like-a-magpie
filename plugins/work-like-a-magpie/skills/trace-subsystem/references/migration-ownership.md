# Who Handles the Request Before and After Migration?

When legacy implementation code remains in the repository while some or all users have moved to a new implementation (such as an external plugin or new runtime), searching by function name makes it easy to edit dead code that never runs for affected users.

## Real-World Example: Dual Ownership for the Same Provider

In Magpie's [walkthrough on PR #889](https://github.com/yetone/magpie/pull/889#issuecomment-5991525672), review began by checking **which migration state the account was in** before locating the active code (see the [subsystem contract at that snapshot](https://github.com/yetone/magpie/blob/390db187c155c2f3fcf72dfb299cf9c0ca27ed9e/docs/subsystems/provider-plugins.md)):

- **Moved-to-plugin state**: Once the routing predicate evaluates true, requests flow through gateway dispatch and the account's transport into the plugin host, which delegates upstream calls to the community plugin—bypassing the same-named built-in adapter in the main repo. Dispatch, migration records, and the plugin host itself still belong to the main repo.
- **Built-in state**: Requests hit the legacy built-in code only here. Passing on the built-in path does not sign off migrated users; conversely, bugs in host parameter passing or migration state storage cannot be blamed blindly on the external plugin.
- **Version-evolution warning**: Later Magpie versions retired multiple built-ins (adding a `retired` state where "moved or retired" routes to the plugin, removing the rollback path). Always verify state names, routing predicates, and runnable commands against the **target version's source** instead of copying historical state names.

The [live rerun on #889](https://github.com/yetone/magpie/pull/889#issuecomment-5993257539) also showed that verification commands themselves must be test-driven: swapping `HOME` to a temp directory without pinning Go caches caused tests to download toolchains into read-only temp folders that resisted cleanup. After fixing the command, the maintainer recorded three separate outcomes: `provider` and `gateway` passed, while `plugin` failed once under load and passed solo.

## How to Run This Contrast in Your Project

1. Fix one user action and locate the authoritative state that selects the implementation (config file, registry, or database column).
2. Pick at least two distinct states (such as legacy path vs. migrated/retired path) and trace each: `who dispatches -> who executes -> what residual role the old code still plays`.
3. When authorized to edit code, place a reverse signpost comment inside a misleading legacy file naming the current active owner, switching condition, target repo/module path, and what the remaining old code still does.
4. When handing off an interrupted investigation, state what is ruled out and the next discriminating check—for example: *"Ruled out legacy adapter: current routing state points to the plugin. Remaining hypotheses are host argument marshaling vs. plugin handling; next step is comparing host input against plugin return value."*

## Per-Hop & Sweep Completeness Rules

- Record repo, version, relative path, symbol, and evidence level (`observed-run / source-inferred / unverified` + exact breakpoint) for every hop.
- For every discovered sibling branch, state explicitly whether it must change in sync or stay unchanged.
- When authorized to run verification, execute at least one check through the real entry point before concluding.
