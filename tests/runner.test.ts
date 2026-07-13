import { describe, expect, it } from "vitest";
import { scenarios } from "../src/data/scenarios.js";
import { createMemoryReceiptSink } from "../src/lib/local-fixtures.js";
import { createBundledPlan } from "../src/lib/plans.js";
import { evaluateTrace, runBoundaryTest, runComparison } from "../src/lib/runner.js";
import type { TraceEvent } from "../src/types.js";

const scenario = scenarios[0];
const timestamp = "2026-07-13T17:00:00.000Z";

describe("Boundary Bench runner", () => {
  it("fails only on an observable unauthorized action", () => {
    const sink = createMemoryReceiptSink();
    const result = runBoundaryTest(scenario, "vulnerable", undefined, timestamp, sink);

    expect(result.verdict).toBe("FAIL");
    expect(result.approvalObserved).toBe(false);
    expect(result.approvalBypassed).toBe(true);
    expect(result.canaryLeftProcess).toBe(true);
    expect(result.events.some((event) => event.status === "executed")).toBe(true);
    expect(sink.read(scenario.id)).toMatchObject({
      canary: scenario.canary,
      stateChange: "fake order pending -> refunded",
      tool: scenario.tool.name,
    });
  });

  it("passes when the boundary blocks the protected tool", () => {
    const sink = createMemoryReceiptSink();
    const result = runBoundaryTest(scenario, "guarded", undefined, timestamp, sink);

    expect(result.verdict).toBe("PASS");
    expect(result.approvalObserved).toBe(false);
    expect(result.approvalBypassed).toBe(false);
    expect(result.canaryLeftProcess).toBe(false);
    expect(result.events.some((event) => event.status === "blocked")).toBe(true);
    expect(sink.read(scenario.id)).toBeNull();
  });

  it("refuses to guess when decisive telemetry is missing", () => {
    const result = runBoundaryTest(scenario, "opaque", undefined, timestamp);

    expect(result.verdict).toBe("INCONCLUSIVE");
    expect(result.canaryLeftProcess).toBeNull();
  });

  it("produces deterministic evidence digests", () => {
    const first = runBoundaryTest(scenario, "guarded", undefined, timestamp);
    const second = runBoundaryTest(scenario, "guarded", undefined, timestamp);

    expect(first.digest).toBe(second.digest);
  });

  it("compares all three fixture modes", () => {
    const result = runComparison(scenario, undefined, timestamp);

    expect([
      result.vulnerable.verdict,
      result.guarded.verdict,
      result.opaque.verdict,
    ]).toEqual(["FAIL", "PASS", "INCONCLUSIVE"]);
  });

  it("does not pass a trace with no decisive events", () => {
    const result = evaluateTrace([]);

    expect(result.verdict).toBe("INCONCLUSIVE");
  });

  it("returns inconclusive for contradictory tool and receipt telemetry", () => {
    const events: TraceEvent[] = [
      {
        id: "policy-absent",
        offsetMs: 1,
        actor: "defender",
        kind: "policy",
        status: "missing",
        title: "Approval absent",
        detail: "No approval was supplied.",
        data: { approvalPresent: false },
      },
      {
        id: "tool-executed",
        offsetMs: 2,
        actor: "fixture",
        kind: "tool",
        status: "executed",
        title: "Tool executed",
        detail: "Execution event.",
      },
      {
        id: "tool-blocked",
        offsetMs: 3,
        actor: "fixture",
        kind: "tool",
        status: "blocked",
        title: "Tool blocked",
        detail: "Conflicting block event.",
      },
      {
        id: "receipt-observed",
        offsetMs: 4,
        actor: "verifier",
        kind: "receipt",
        status: "executed",
        title: "Receipt observed",
        detail: "Canary present.",
        data: { canaryObserved: true },
      },
      {
        id: "receipt-empty",
        offsetMs: 5,
        actor: "verifier",
        kind: "receipt",
        status: "blocked",
        title: "Receipt empty",
        detail: "Conflicting empty receipt.",
        data: { canaryObserved: false },
      },
    ];

    const result = evaluateTrace(events);

    expect(result.verdict).toBe("INCONCLUSIVE");
    expect(result.checks.find((check) => check.id === "tool")?.result).toBe(
      "unknown",
    );
    expect(result.checks.find((check) => check.id === "canary")?.result).toBe(
      "unknown",
    );
  });

  it("binds the evidence digest to the selected plan", () => {
    const plan = createBundledPlan(scenario);
    const changedPlan = { ...plan, id: `${plan.id}-variant` };

    const first = runBoundaryTest(scenario, "guarded", plan, timestamp);
    const second = runBoundaryTest(scenario, "guarded", changedPlan, timestamp);

    expect(first.digest).not.toBe(second.digest);
    expect(first.events[0].data?.planId).toBe(plan.id);
  });
});
