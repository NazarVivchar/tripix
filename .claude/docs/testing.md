# Testing strategy

Goal: real regression protection on what matters, with minimal token spend. Tripix is a demo project, so test less and put effort where it pays off.

## Rules for agents

- Unit-test logic only: services, pure functions, anything with branching (price calculation, date validation, search filtering).
- Test each WebMCP tool directly: call it and check the result. No browser UI needed.
- Playwright e2e for critical flows only (2-4 tests total, e.g. search -> select -> book for flights and hotels). Do not add one per story.
- No component tests for every Angular component unless asked.
- No agent-driven browser testing by default (screenshots and DOM snapshots burn tokens). Use it only to debug a specific failure or check a visual detail once.
- Write tests per acceptance criterion and reference the AC ID in the test name, so coverage is traceable without extra review.
- Mock the backend / use fixtures so tests are deterministic.
- Run tests through Nx with a concise reporter and read only failures, not full logs.
- Purely visual or low-risk stories may be verified by a quick manual look instead of an automated test.
- A story mentions verification only when it deviates from these defaults (e.g. "e2e required").

## Agent workflow

- Small stories: the implementation agent writes tests together with the code, from the ACs.
- The testing agent (independent verification) matters most where logic is risky: booking logic, anything involving money or dates.

## Summary

| Layer                       | Amount              | Cost                   |
| --------------------------- | ------------------- | ---------------------- |
| Unit (logic)                | As needed per story | Low                    |
| WebMCP tool tests           | One per tool        | Low                    |
| Playwright e2e              | 2-4 critical flows  | Medium once, then free |
| Agent-driven browser checks | Rare, on demand     | High                   |

## References

- Story format for Plane work items: `.claude/docs/story-template.md`
- Testing rules and token-saving defaults: `.claude/docs/testing.md`
