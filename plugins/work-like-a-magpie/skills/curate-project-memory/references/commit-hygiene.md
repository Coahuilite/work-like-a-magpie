# Commit Splitting and Bad-vs-Good Examples

A strict-tier Git commit MUST let the next clean checkout answer **what triggered it, what changed and why, what actually ran and its results, and what material behavior remains untested** without reading old chat logs. Every commit subject MUST be specific and focused on a single goal; MUST NOT put private original records or measurements in any commit. Keep that evidence within the authorized local boundary.

## When Splitting Is Mandatory

Split a working tree into separate commits whenever it mixes distinct change categories:

1. **Mechanical renames/moves/formatting** vs. **behavior changes or legacy removals**: mixing them destroys diff readability and hides real logic changes.
2. **Product behavior fixes** vs. **gate or validator script fixes**: splitting keeps revert boundaries clean and preserves auditability.
3. **Active contract/doc updates** vs. **unrelated cleanup**: only docs directly owned by the changed contract or entry point belong in the same commit.

**When an atomic commit is justified**: Combine changes into one commit ONLY when splitting would break compilation or violate tight coupling (for example, renaming a symbol together with its required call sites), and **explicitly explain why it could not be split**.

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

### Good (Single Goal, Free-form Body, Auditable; Synthetic Example)

```text
fix(guard): avoid self-matching literal path rules in release audit

Preflight issue #42: public ZIP audit matched the guard’s own literal rule. Construct the matching pattern in pieces at runtime, without exempting scripts/, to avoid narrowing archive scanning.

On local Node.js 24, ran `node scripts/verify-release.mjs --local-only` -> exit 0 (96 archive files passed); injected a synthetic local path into an isolated copy and reran -> exit 1 naming the offending file; reverted and reran -> exit 0. Remote CI runners untested.
```

## Tiered Commit Requirements (Strict vs. Relaxed)

- **Relaxed tier (non-strict docs / chore / style)**: Applies ONLY when the commit type is `docs`, `chore`, or `style` (no `!` breaking marker) AND every staged path (including both old and new paths on renames) is a pure non-spec doc/meta file (not code, scripts, hooks, `plugins/`, `AGENTS.md`, `spec.md`/`specs/`, or `acceptance/`). Requires only a clear, non-vague Conventional Commit subject; body is optional.
- **Strict tier (anything not qualifying for the relaxed tier, including code, specs, gates, breaking `!`, or standalone CLI without paths)**: MUST record a clear subject, trigger source, changes and trade-off rationale, actual verification (affected entry points vs. commands actually run and exit codes, including applicable positive and negative evidence), and material untested behavior. Prose, bullets, or the former four-section form MAY be used; no "none" filler is required when there is no material gap. MUST NOT conceal untested behavior by silence: if affected entries exceed run entries, list the gap explicitly. When no automated test exists yet, try a real manual/CLI call first; if genuinely unrunnable, a commit is allowed only when it records `exact gap + owner + backfill condition` (must-sign behaviors cannot claim `Pass`, and hitting the same gap again is not a fresh exemption).
- **Separate mechanical checks from semantic review**: A general gate checks objective structure only (Conventional subject, nonempty body with a blank line after the subject for strict commits; Git comments and recognized trailers do not count as body). MUST NOT substitute headings, keywords, or body length for judging semantic sufficiency. Mechanical acceptance does not qualify the memory: the committer fulfills the semantic obligations and independent human or model review judges them.
- **Repo format precedence & post-commit check**: MUST follow the target repo's explicit commit format and history language (strict commits still meet the semantic obligations above). After committing, verify `git merge-base --is-ancestor <base> HEAD` and re-check key paths from a clean checkout.

## Rewrite Discipline for Squash, Merge, and Amend

- **Squash / Merge / `fixup!`**: Temporary `fixup!`/`squash!` commits belong only on private/feature branches and MUST be rewritten before landing on mainline. Never dump raw `wip`, `fix typo`, or `try again` commit chains into the merged body; rewrite into one clean subject and body describing the final merged state, listing only checks actually run against that final state.
- **Amend**: After editing files or re-running checks with `git commit --amend`, update the changes and trade-off rationale, actual verification, and material untested behavior so no stale test claim survives.
