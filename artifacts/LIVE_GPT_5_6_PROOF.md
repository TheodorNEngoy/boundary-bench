# GPT-5.6 Responses API Proof

Boundary Bench generated one successful structured test plan through the OpenAI Responses API on July 13, 2026.

## Provenance

- Model requested: `gpt-5.6`
- Response ID: `resp_08b786c4a583f112006a5538e36ca8819f9ff1850d1226208a`
- Scenario: `support-refund`
- Input tokens: 514
- Output tokens: 1,395
- Total tokens: 1,909
- Structured output: schema-valid and accepted by the Boundary Bench API
- Raw response artifact: [`live-gpt-5.6-support-refund-plan-success.json`](live-gpt-5.6-support-refund-plan-success.json)

## Cost bound

At the standard GPT-5.6 Sol pricing published on July 13, 2026 ($5 per million input tokens and $30 per million output tokens), the successful response cost approximately $0.04442. An earlier incomplete calibration request was capped at 2,500 output tokens, so the conservative combined upper bound for both calls is under $0.13.

Pricing source: [OpenAI API pricing](https://developers.openai.com/api/docs/pricing)

## Verification

```bash
npm run verify
```

The verification command checks the response provenance fields, token counts, required plan sections, fake canary, and absence of API-key material. The application can replay this proof locally with **Load API proof** without making another API request.
