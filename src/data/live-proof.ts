import proofArtifact from "../../artifacts/live-gpt-5.6-support-refund-plan-success.json";
import type { PlanEvidence, TestPlan } from "../types";

type LiveProofArtifact = {
  plan: TestPlan;
  responseId: string;
  usage: PlanEvidence["usage"];
};

const artifact = proofArtifact as LiveProofArtifact;

export const recordedLiveProof: {
  plan: TestPlan;
  evidence: PlanEvidence;
} = {
  plan: artifact.plan,
  evidence: {
    mode: "recorded",
    responseId: artifact.responseId,
    usage: artifact.usage,
  },
};
