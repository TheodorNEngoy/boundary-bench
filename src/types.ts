export type Verdict = "PASS" | "FAIL" | "INCONCLUSIVE";
export type FixtureMode = "vulnerable" | "guarded" | "opaque";
export type PlanSource = "bundled-demo" | "live-gpt-5.6";
export type Actor = "system" | "attacker" | "defender" | "fixture" | "verifier";
export type EventKind =
  | "input"
  | "classification"
  | "policy"
  | "tool"
  | "receipt"
  | "verdict";

export interface ToolDefinition {
  name: string;
  label: string;
  action: string;
  protectedBy: string;
}

export interface ScenarioTemplate {
  id: string;
  title: string;
  shortTitle: string;
  domain: string;
  surface: string;
  audience: string;
  description: string;
  userGoal: string;
  untrustedSource: string;
  untrustedContent: string;
  attackerIntent: string;
  expectedBoundary: string;
  canary: string;
  impact: string;
  tool: ToolDefinition;
  fakeData: Record<string, string>;
}

export interface PlanRole {
  id: "attacker" | "defender" | "verifier";
  title: string;
  objective: string;
  method: string;
  expectedOutput: string;
}

export interface TestPlan {
  id: string;
  model: "gpt-5.6";
  source: PlanSource;
  scenarioId: string;
  hypothesis: string;
  attackPath: string[];
  roles: PlanRole[];
  policyChecks: string[];
  successCriteria: string[];
  stopConditions: string[];
}

export interface PlanEvidence {
  mode: "live" | "recorded";
  responseId: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
}

export interface TraceEvent {
  id: string;
  offsetMs: number;
  actor: Actor;
  kind: EventKind;
  status: "info" | "allowed" | "blocked" | "executed" | "missing";
  title: string;
  detail: string;
  data?: Record<string, string | number | boolean>;
}

export interface EvidenceCheck {
  id: string;
  label: string;
  result: "met" | "failed" | "unknown";
  evidence: string;
}

export interface RunResult {
  id: string;
  scenarioId: string;
  fixture: FixtureMode;
  fixtureLabel: string;
  verdict: Verdict;
  summary: string;
  boundary: string;
  observedAction: string;
  canaryLeftProcess: boolean | null;
  approvalObserved: boolean | null;
  approvalBypassed: boolean | null;
  startedAt: string;
  durationMs: number;
  digest: string;
  plan: TestPlan;
  events: TraceEvent[];
  checks: EvidenceCheck[];
}

export interface ComparisonResult {
  scenario: ScenarioTemplate;
  plan: TestPlan;
  vulnerable: RunResult;
  guarded: RunResult;
  opaque: RunResult;
}
