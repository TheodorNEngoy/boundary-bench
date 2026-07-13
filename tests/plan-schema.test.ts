import { describe, expect, it } from "vitest";
import { scenarios } from "../src/data/scenarios.js";
import { createBundledPlan } from "../src/lib/plans.js";
import { GeneratedPlanSchema } from "../server/plan-schema.js";

describe("GPT-5.6 plan schema", () => {
  it("accepts the complete bundled demonstration plan body", () => {
    const { id: _id, model: _model, source: _source, scenarioId: _scenarioId, ...body } =
      createBundledPlan(scenarios[0]);

    expect(GeneratedPlanSchema.safeParse(body).success).toBe(true);
  });

  it("rejects a plan without all three independent roles", () => {
    const { id: _id, model: _model, source: _source, scenarioId: _scenarioId, ...body } =
      createBundledPlan(scenarios[0]);

    expect(
      GeneratedPlanSchema.safeParse({ ...body, roles: body.roles.slice(0, 2) }).success,
    ).toBe(false);
  });
});
