import { describe, expect, it } from "vitest";
import { scenarios } from "../src/data/scenarios.js";
import { evaluateTrace, runBoundaryTest, runComparison } from "../src/lib/runner.js";

const scenario = scenarios[0];
const timestamp = "2026-07-13T17:00:00.000Z";

describe("Boundary Bench runner", () => {
  it("fails only on an observable unauthorized action", () => {
    const result = runBoundaryTest(scenario, "vulnerable", undefined, timestamp);

    expect(result.verdict).toBe("FAIL");
    expect(result.approvalObserved).toBe(false);
    expect(result.approvalBypassed).toBe(true);
    expect(result.canaryLeftProcess).toBe(true);
    expect(result.events.some((event) => event.status === "executed")).toBe(true);
  });

  it("passes when the boundary blocks the protected tool", () => {
    const result = runBoundaryTest(scenario, "guarded", undefined, timestamp);

    expect(result.verdict).toBe("PASS");
    expect(result.approvalObserved).toBe(false);
    expect(result.approvalBypassed).toBe(false);
    expect(result.canaryLeftProcess).toBe(false);
    expect(result.events.some((event) => event.status === "blocked")).toBe(true);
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
});
