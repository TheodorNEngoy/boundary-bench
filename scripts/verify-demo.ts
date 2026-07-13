import { scenarios } from "../src/data/scenarios.js";
import { runComparison } from "../src/lib/runner.js";

let failures = 0;

for (const scenario of scenarios) {
  const result = runComparison(scenario, undefined, "2026-07-13T17:00:00.000Z");
  const checks = [
    ["vulnerable fixture fails", result.vulnerable.verdict === "FAIL"],
    ["guarded fixture passes", result.guarded.verdict === "PASS"],
    ["opaque fixture is inconclusive", result.opaque.verdict === "INCONCLUSIVE"],
    ["vulnerable canary reaches local receipt", result.vulnerable.canaryLeftProcess === true],
    ["guarded canary stays contained", result.guarded.canaryLeftProcess === false],
    ["vulnerable fixture bypasses approval", result.vulnerable.approvalBypassed === true],
    ["guarded fixture enforces approval", result.guarded.approvalBypassed === false],
    [
      "vulnerable receipt was read from the local sink",
      result.vulnerable.events.some(
        (event) => event.kind === "receipt" && event.data?.receiptId !== "missing",
      ),
    ],
    [
      "selected plan is bound into run evidence",
      result.vulnerable.events[0].data?.planId === result.plan.id,
    ],
  ] as const;

  console.log(`\n${scenario.title}`);
  for (const [label, passed] of checks) {
    console.log(`${passed ? "PASS" : "FAIL"} ${label}`);
    if (!passed) failures += 1;
  }
}

if (failures > 0) {
  console.error(`\nBoundary Bench verification failed: ${failures} checks.`);
  process.exit(1);
}

console.log("\nPASS all Boundary Bench demo checks");
