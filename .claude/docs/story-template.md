# Story template (Plane work item description)

Applies to feature stories. Bug and chore variants are defined separately.

Rules:

- Optional sections: delete the whole section if unused; never leave it empty or with placeholder text.
- Keep guidance in HTML comments so it does not leak into the work item.
- A short story may contain only Summary and Acceptance criteria.

```markdown
## Summary

As a <user>, I want <capability>, so that <outcome>.

## Context

Why this matters, PRD link. (Dependencies: use Plane work item relations, not prose.)

## Out of scope

Only what an agent might plausibly build but shouldn't.

## Acceptance criteria

<!-- Observable and testable, no implementation detail (no "uses RxJS", "calls service X").
     Include edge, empty and error cases that matter; the testing agent works from this.
     Tests and PRs reference AC IDs. Split the story if it exceeds ~8 ACs or spans several areas. -->

- AC1: Given … when … then …
- AC2: …
  (Behavior as Given/When/Then; small UI details as plain checklist items.)

## Design (UI stories only)

**Brief:** screen/flow to design, content shown, behavior worth reflecting.
**Output (design agent):** design file, page and frame names + notes not visible in the frames.
<!-- ACs take precedence over the design. Visual details (spacing, colors, copy): follow the design.
     Serious behavioral discrepancy (the design implies different behavior, content or flow than an AC):
     report BLOCKED with the discrepancy. The orchestrator comments and moves the item to Blocked. -->

## Notes

Patterns/components to reuse, feature flags, API or WebMCP contract, test data.
<!-- Mention verification only if it deviates from project defaults (e.g. "e2e required").
     See .claude/docs/testing.md. -->

## Open questions

- [ ] Question or discrepancy (owner)

<!-- Agents: if any box is unchecked, report BLOCKED naming it; the orchestrator moves the item (see WORKFLOW.md).
     Humans: tick and answer inline, or move the answer to Notes. -->
```
