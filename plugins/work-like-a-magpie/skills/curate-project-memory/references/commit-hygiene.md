# Commit Splitting and Bad-vs-Good Examples

A clear Git commit should let the next clean checkout answer **why it changed, what trade-offs were made, how it was verified, and what remains untested** without reading old chat logs.

## When Splitting Is Mandatory

Split a working tree into separate commits whenever it mixes distinct change categories:

1. **Mechanical renames/moves/formatting** vs. **behavior changes or legacy removals**: mixing them destroys diff readability and hides real logic changes.
2. **Product behavior fixes** vs. **gate or validator script fixes**: splitting keeps revert boundaries clean and preserves auditability.
3. **Active contract/doc updates** vs. **unrelated cleanup**: only docs directly owned by the changed contract or entry point belong in the same commit.

**When an atomic commit is justified**: Combine changes into one commit ONLY when splitting would break compilation or violate tight coupling (for example, renaming a symbol together with its required call sites), and **explicitly explain why it could not be split under `Rationale`**.

**Who decides how to split**: When the task already authorizes local commits and the criteria above classify the changes clearly, the agent splits and commits them directly without asking the user (read-only tasks still deliver only the proposed split); only when the criteria do not cover a change, or a change fits two categories and the classification is ambiguous, list the proposed split (files and subject per commit) for the owner to confirm.

## Bad vs. Good Commit Examples

### Bad (Bundled, Vague, Untraceable)

```text
refactor!: update tools and clean up legacy

- Rename projects and namespaces
- Remove old legacy profile
- Fix guard scripts and docs
```

**Why it fails**: Vague subject; bundles renaming, legacy removal, script fixes, and doc edits; omits trigger source, key trade-offs (e.g., why certain compatibility fields stayed), actual verification commands/exit codes, and untested scope.

### Good (Single Goal, Complete Four Sections, Auditable)

```text
fix(guard): avoid self-matching literal path rules in release audit

Trigger:
- Release preflight issue #42: public ZIP audit failed by matching its own literal regex rule.

Rationale:
- Before: literal local-path patterns inside the audit script matched themselves inside the packaged source archive and exited 1.
- After: construct the pattern at runtime without relaxing archive member scanning.
- Trade-off: rejected excluding `scripts/` wholesale so real leaked paths inside scripts are still caught.

Verification:
- `node scripts/verify-release.mjs --local-only` -> exit 0 (96 archive files passed).
- Break-on-purpose: injected a synthetic local path into an isolated copy -> exit 1 naming the offending file; reverted and confirmed exit 0.

Untested:
- Not run on remote CI runners; verified on local Node.js 24 only.
```

## Tiered Commit Structure (Strict vs. Relaxed)

- **Relaxed tier (non-strict docs / chore / style)**: Applies ONLY when the commit type is `docs`, `chore`, or `style` (no `!` breaking marker) AND every staged path (including both old and new paths on renames) is a pure non-spec doc/meta file (not code, scripts, hooks, `plugins/`, `AGENTS.md`, `spec.md`/`specs/`, or `acceptance/`). Requires only a clear, non-vague Conventional Commit subject; structured body is optional.
- **Strict tier (code, specs, gates, breaking `!`, or standalone CLI without paths)**: Requires a clear subject plus `Trigger`, `Rationale`, `Verification` (affected entry points vs. actually run commands & exit codes), and `Untested`. Never use silence to imply "fully tested": if affected entries exceed run entries, list the gap explicitly. When no automated test exists yet, try a real manual/CLI call first; if genuinely unrunnable, commit is allowed only when `Untested` records `exact gap + owner + backfill condition` (must-sign behaviors cannot claim `Pass`, and hitting the same gap again is not a fresh exemption).
- **Repo format precedence & post-commit check**: Follow the target repo's existing commit format and history language first (still keeping the four traceable facts on strict commits). After committing, verify `git merge-base --is-ancestor <base> HEAD` and re-check key paths from a clean checkout.

## Rewrite Discipline for Squash, Merge, and Amend

- **Squash / Merge / `fixup!`**: Temporary `fixup!`/`squash!` commits belong only on private/feature branches and MUST be rewritten before landing on mainline. Never dump raw `wip`, `fix typo`, or `try again` commit chains into the merged body; rewrite into one clean subject and body describing the final merged state, listing only checks actually run against that final state.
- **Amend**: After editing files or re-running checks with `git commit --amend`, update `Rationale`, `Verification`, and `Untested` so no stale test claim survives.
