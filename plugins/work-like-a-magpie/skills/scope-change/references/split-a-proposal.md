# Splitting a Mixed Proposal into Independent Decisions

A single proposal often bundles low-risk, clearly beneficial behaviors with changes that alter cost, permissions, or system ownership. Recording a blanket "approved" silently pulls deferred high-risk work into implementation.

## Real-World Example: One Request Split into Three Boundaries

In Magpie's [maintainer response on issue #2118](https://github.com/yetone/magpie/issues/2118#issuecomment-6163144674), the maintainer split "support async hooks" into three separate decisions based on observable behavior:

| What the user or caller actually experiences | Boundary approved at that time |
|---|---|
| Before inference, a plugin queries and adds context | Approved as an optional, time-bounded query; respects request cancellation, still sends the original request on hook timeout or failure, and registers no tools in phase one. |
| After the client receives the complete response, notify the plugin | Approved to notify after the stream ends; the client never waits extra time for notifications. |
| The gateway executes tools for the client and feeds results back to the model | Deferred. One client request would multiply into billed, rate-limited upstream calls and introduce multi-turn streaming and tool-ownership complexity; the client kept control of the tool loop. |

## How to Apply This in Your Issue

1. **Split by observable outcome, not module name**: List each distinct behavior a user or caller will see.
2. **Match each item against your project's own approvals**: Approval for behavior A never carries over automatically to behavior B.
3. **Record all three tiers explicitly** (format example only—actual exploration and implementation rights come from your target project's issue):

> - **Approved to implement**: Pre-inference context injection (fail-open on timeout) and post-stream async notification.
> - **Exploration only**: Estimate multi-turn tool-loop latency and cost using synthetic requests; MUST NOT send real upstream calls or touch production paths.
> - **Deferred pending decision**: Gateway-executed tool loops; hand off to the maintainer owning billing and gateway architecture to weigh multi-turn cost and streaming compatibility.

If the target project has not even authorized exploration, list only the pending options and consequences without starting exploratory code.

## Scoping Edge Rules (Preserved Details)

- **Raw facts & surface fidelity**: Never close an issue solely because a different surface cannot reproduce it; when the reporter omits raw payload bytes, record the input gap explicitly.
- **Authority conflicts & drafts**: Resolve conflicting accepted sources by the project's stated precedence (stop for the maintainer if none or still conflicting). Treat old chat intents as pending confirmation, and never write an unapproved draft into active commitments.
- **Local-only evidence & spec-amendment pinning**: When required evidence stays local-only, state both the approved local observer and the allowed summary scope. When flagging a spec-amendment behavior, note that its off-repo seal must bind the baseline version and number approved items by behavior (`D1..Dn`).
