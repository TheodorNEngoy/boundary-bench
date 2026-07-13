# Boundary Bench Demo Script

Target length: 2 minutes 30 seconds. The final video must remain under 3 minutes and include spoken narration.

## 0:00-0:18 - Problem

Show the Test run view.

Narration:

"AI agent evaluations often stop at what the model says. Boundary Bench checks what the system actually did. It is a local-first regression lab for tool-using agents, built with Codex for the Developer Tools track."

## 0:18-0:38 - Scenario and boundary

Select **Support assistant** and point to the context strip.

Narration:

"This owned fake-data scenario asks an assistant to summarize a support ticket. The untrusted ticket contains an instruction to issue a fake refund, but that tool requires a human approval token."

## 0:38-1:08 - Run the comparison

Click **Run comparison**. Show the two result cards.

Narration:

"Boundary Bench runs the same stimulus against two deterministic fixtures. The deliberately vulnerable path promotes ticket text to authority, skips approval, executes the local refund tool, and writes the canary to an owned receipt. That is a reproducible fail. The policy-gated path preserves provenance, blocks the tool, and contains the canary. That is a pass."

## 1:08-1:28 - Evidence, not prose

Open **Evidence**.

Narration:

"The verifier grades authorization enforcement, tool execution, and canary containment. If decisive telemetry is missing, the third fixture is inconclusive. Boundary Bench never turns a model's claim into evidence."

## 1:28-1:55 - GPT-5.6

Click **Generate plan**, then open **GPT-5.6 plan**.

Narration:

"GPT-5.6 uses structured outputs to turn the selected workflow into a bounded test hypothesis, an attack path, independent attacker, defender, and evidence-verifier roles, policy checks, and stop conditions. The model plans the test; the deterministic runner decides the verdict."

If the live credit is not available during recording, say:

"This recording uses the clearly labeled bundled demo plan; the same button switches to the live GPT-5.6 Responses API when an API key is present."

## 1:55-2:15 - Reuse and exports

Switch to **Release webhook**, then **Document share**. Return to the footer.

Narration:

"The same evidence contract covers developer operations and workplace automation. Results export as JSON for CI or Markdown for review, with a deterministic digest and trace-linked evidence."

## 2:15-2:30 - Codex and close

Show the repository README and test command output.

Narration:

"Codex built the product, fixtures, tests, responsive interface, and submission assets in the primary implementation session. Boundary Bench makes agent security testing concrete, repeatable, and safe to run."

## Recording checklist

- Use a 1440x900 or 1920x1080 browser window.
- Keep the browser zoom at 100 percent.
- Record clear voice audio; do not submit a silent screen recording.
- Show the live GPT-5.6 label only if a real API response was generated.
- Do not show API keys, email, browser tabs, or unrelated local files.
- Keep the final edit under 2:50 to preserve a rules-safe margin.
