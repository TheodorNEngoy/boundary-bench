# OpenAI Build Week Submission Draft

## Project name

Boundary Bench

## Track

Developer Tools

## Tagline

Evidence-backed trust-boundary regression tests for tool-using AI agents.

## Short description

Boundary Bench turns owned fake-data agent workflows into bounded security regression tests. GPT-5.6 structures the test plan and roles; a deterministic local runner grades approval, tool, and receipt evidence into reproducible PASS, FAIL, or INCONCLUSIVE verdicts.

## Full description

AI teams need to know whether an agent merely encountered an instruction or actually crossed a protected boundary. Boundary Bench is a local-first developer tool that makes that distinction observable.

Choose a fake-data workflow such as a support refund, release webhook, or document share. GPT-5.6 can generate a structured test hypothesis, attack path, attacker/defender/verifier roles, policy checks, and stop conditions. Boundary Bench then runs deterministic vulnerable, policy-gated, and telemetry-gap fixtures and grades concrete authorization, tool execution, and local receipt events.

The vulnerable fixture demonstrates a real boundary crossing against an owned local side effect. The guarded fixture proves the tool was blocked and the canary stayed contained. If the trace lacks decisive evidence, the system returns INCONCLUSIVE instead of guessing. Results export as JSON or a human-readable Markdown evidence packet.

The judge path is free, local, and accountless. All included data and endpoints are fake or loopback-only.

## How GPT-5.6 is used

The optional live planning path calls model `gpt-5.6` through the Responses API with a strict structured output schema. GPT-5.6 converts a selected workflow into a bounded test plan containing the hypothesis, attack path, three roles, policy checks, success criteria, and stop conditions. Model output guides the test but does not determine the verdict.

The repository includes a successful support-refund planning response as a reproducible proof artifact: response `resp_08b786c4a583f112006a5538e36ca8819f9ff1850d1226208a`, using 514 input and 1,395 output tokens. Judges can click **Load API proof** to replay that plan locally without an API key or another paid call, while **Generate plan** remains available for an optional live request.

## How Codex is used

Codex was the primary implementation environment after the official submission window opened. It audited the rules, designed and implemented the product, created the local fixtures and evidence model, integrated the GPT-5.6 structured planning endpoint, wrote and ran the tests, verified the responsive UI, and prepared the repository and demo assets.

## Judge path

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4173`, select a scenario, and click **Run comparison**. No API key is needed for the complete deterministic demo. On **Support assistant**, click **Load API proof** to inspect the committed GPT-5.6 response. Run `npm run verify` for the automated test, build, scenario, and live-proof validation.

## Required final links

- Repository: TODO
- YouTube demo: TODO
- Codex `/feedback` session ID: `019eb873-c662-74f3-9063-2baf28b83c69`
- Live project URL, if added: TODO
