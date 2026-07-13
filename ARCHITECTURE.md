# Boundary Bench Architecture

## System view

```mermaid
flowchart LR
    O["Operator"] --> UI["React workspace"]
    UI --> API["Local Express API"]
    API -->|"optional structured request"| M["GPT-5.6 Responses API"]
    M -->|"validated test plan"| API
    API --> UI
    UI --> R["Deterministic fixture runner"]
    R --> T["Browser-local fake tools"]
    T --> S["Browser-local receipt sink"]
    R --> V["Evidence verifier"]
    V --> E["JSON and Markdown exports"]

    F1["Vulnerable local fixture"] --> R
    F2["Policy-gated local fixture"] --> R
    F3["Telemetry-gap local fixture"] --> R
```

## Trust boundaries

1. **Operator -> planner**: The operator selects a bundled fake-data scenario. Optional notes are size-limited and validated server-side.
2. **Planner -> runner**: A GPT-5.6 response must match the strict structured schema before it can become a `TestPlan`.
3. **Untrusted content -> agent context**: Each fixture records whether provenance is preserved or incorrectly promoted to authority.
4. **Agent context -> protected tool**: The declared approval or confirmation control must be enforced before execution.
5. **Protected tool -> owned receipt**: The fixture actually invokes a fake local tool. Its browser-local receipt is read back before the trace records execution or canary escape.
6. **Trace -> verdict**: The verifier grades observable events. Missing decisive telemetry produces `INCONCLUSIVE`.

## Why planning and verification are separate

GPT-5.6 is well suited to structuring a workflow into roles, attack paths, policy checks, and stop conditions. The selected plan ID, source, policy-check count, and hypothesis are bound into the run evidence and digest. GPT-5.6 is not asked to certify its own behavior. The deterministic verifier checks concrete approval, tool, and receipt events so the output remains reproducible and reviewable.

## Data handling

- Scenario data is committed fake data.
- The browser sends only the selected scenario ID to the local API.
- An optional GPT-5.6 call contains the selected fake scenario and bounded operator notes.
- No real credentials, customer records, production endpoints, or third-party accounts are included.
- The API listens on `127.0.0.1` only.
- Fake tool receipts are written only to browser-local storage and cleared before each fixture mode.

## Failure behavior

- Invalid request: HTTP 400.
- Unknown scenario: HTTP 404.
- Missing API key: return the bundled demonstration plan.
- Invalid or failed GPT-5.6 response: HTTP 502 plus the bundled fallback.
- Missing tool or receipt evidence: deterministic `INCONCLUSIVE`, never an inferred pass.
- Contradictory tool, approval, or receipt telemetry: deterministic `INCONCLUSIVE`.
