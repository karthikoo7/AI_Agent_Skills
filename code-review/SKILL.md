---
name: code-review
description: Review code changes for actionable correctness, security, maintainability, and test coverage issues.
disable-model-invocation: true
---

Review the requested changes. If no scope is provided, review uncommitted
tracked changes and relevant new source files.

Do not modify files unless explicitly asked.

Process:
1. Read project guidelines and inspect the diff.
2. Read enough surrounding code and callers to understand the behavior.
3. Prioritize:
   - Incorrect behavior and regressions
   - Security and sensitive-data exposure
   - Data loss, concurrency, and resource-management errors
   - API compatibility and error handling
   - Material performance problems
   - Missing tests for meaningful changed behavior
4. Run focused checks when practical.
5. Verify each suspected issue against the code before reporting it.

Review standards:
- Report actionable issues introduced or exposed by the change.
- Give the concrete trigger, impact, and file/line location.
- Distinguish confirmed defects from questions or uncertainty.
- Avoid speculative concerns and stylistic preferences already handled
  by tooling.
- Do not recommend abstraction without a concrete benefit.
- Do not invent findings to fill a quota.

Output:
- Findings first, ordered by severity.
- For each finding: severity, location, impact, and suggested correction.
- Then list checks performed and any verification gaps.
- If no actionable findings were found, say so plainly.
