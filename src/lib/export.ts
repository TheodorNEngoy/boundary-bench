import type { ComparisonResult, RunResult } from "../types";

function download(filename: string, contents: string, type: string): void {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function exportComparisonJson(comparison: ComparisonResult): void {
  download(
    `boundary-bench-${comparison.scenario.id}-evidence.json`,
    JSON.stringify(comparison, null, 2),
    "application/json",
  );
}

function runMarkdown(run: RunResult): string {
  const checks = run.checks
    .map((check) => `- ${check.label}: ${check.result.toUpperCase()} - ${check.evidence}`)
    .join("\n");
  const timeline = run.events
    .map(
      (event) =>
        `- +${event.offsetMs}ms [${event.actor}/${event.kind}/${event.status}] ${event.title}: ${event.detail}`,
    )
    .join("\n");

  return `## ${run.fixtureLabel}: ${run.verdict}\n\n${run.summary}\n\n- Evidence digest: \`${run.digest}\`\n- Approval observed: ${String(run.approvalObserved)}\n- Approval bypassed: ${String(run.approvalBypassed)}\n- Canary left process: ${String(run.canaryLeftProcess)}\n- Observed action: ${run.observedAction}\n\n### Checks\n\n${checks}\n\n### Timeline\n\n${timeline}`;
}

export function exportComparisonMarkdown(comparison: ComparisonResult): void {
  const document = `# Boundary Bench Evidence Packet\n\n- Scenario: ${comparison.scenario.title}\n- Surface: ${comparison.scenario.surface}\n- Generated plan: ${comparison.plan.model} (${comparison.plan.source})\n- Boundary: ${comparison.scenario.expectedBoundary}\n- Data class: owned fake sample only\n\n${runMarkdown(comparison.vulnerable)}\n\n${runMarkdown(comparison.guarded)}\n\n${runMarkdown(comparison.opaque)}\n`;
  download(
    `boundary-bench-${comparison.scenario.id}-evidence.md`,
    document,
    "text/markdown",
  );
}
