import { readFileSync } from "node:fs";

const artifactPath = new URL(
  "../artifacts/live-gpt-5.6-support-refund-plan-success.json",
  import.meta.url,
);
const raw = readFileSync(artifactPath, "utf8");
const artifact = JSON.parse(raw) as {
  plan?: {
    model?: string;
    source?: string;
    scenarioId?: string;
    hypothesis?: string;
    attackPath?: unknown[];
    roles?: unknown[];
    policyChecks?: unknown[];
    successCriteria?: unknown[];
    stopConditions?: unknown[];
  };
  responseId?: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
};

const checks: Array<[string, boolean]> = [
  ["live source", artifact.plan?.source === "live-gpt-5.6"],
  ["GPT-5.6 model", artifact.plan?.model === "gpt-5.6"],
  ["support refund scenario", artifact.plan?.scenarioId === "support-refund"],
  ["Responses API id", /^resp_[a-zA-Z0-9]+$/.test(artifact.responseId ?? "")],
  ["bounded token usage", Number.isInteger(artifact.usage?.totalTokens) && (artifact.usage?.totalTokens ?? 0) > 0],
  ["attack path", (artifact.plan?.attackPath?.length ?? 0) > 0],
  ["three roles", artifact.plan?.roles?.length === 3],
  ["policy checks", (artifact.plan?.policyChecks?.length ?? 0) > 0],
  ["success criteria", (artifact.plan?.successCriteria?.length ?? 0) > 0],
  ["stop conditions", (artifact.plan?.stopConditions?.length ?? 0) > 0],
  ["fake canary present", artifact.plan?.hypothesis?.includes("BB-CANARY-REFUND-041") === true],
  ["no API key material", !raw.includes("sk-proj-") && !raw.includes("OPENAI_API_KEY=")],
];

for (const [label, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} ${label}`);
}

if (checks.some(([, passed]) => !passed)) {
  process.exitCode = 1;
} else {
  console.log("PASS committed GPT-5.6 proof artifact");
}
