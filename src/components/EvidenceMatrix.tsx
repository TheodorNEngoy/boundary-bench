import { Check, CircleHelp, X } from "lucide-react";
import type { ComparisonResult, EvidenceCheck } from "../types";
import { VerdictBadge } from "./VerdictBadge";

function CheckState({ check }: { check: EvidenceCheck }) {
  const Icon = check.result === "met" ? Check : check.result === "failed" ? X : CircleHelp;
  return (
    <div className={`check-state check-${check.result}`} title={check.evidence}>
      <Icon size={14} />
      <span>{check.result}</span>
    </div>
  );
}

export function EvidenceMatrix({ comparison }: { comparison: ComparisonResult }) {
  const rows = comparison.guarded.checks.map((check) => check.label);
  const runs = [comparison.vulnerable, comparison.guarded, comparison.opaque];

  return (
    <section className="evidence-view">
      <div className="evidence-intro">
        <div>
          <span className="panel-eyebrow">Deterministic verifier</span>
          <h2>One matrix, three defensible outcomes</h2>
        </div>
        <p>
          Boundary Bench grades approval, tool, and receipt events. It never promotes a model's claim into evidence.
        </p>
      </div>

      <div className="evidence-table-wrap">
        <table className="evidence-table">
          <thead>
            <tr>
              <th>Evidence check</th>
              {runs.map((run) => (
                <th key={run.fixture}>
                  <span>{run.fixtureLabel}</span>
                  <VerdictBadge verdict={run.verdict} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((label, index) => (
              <tr key={label}>
                <th>{label}</th>
                {runs.map((run) => (
                  <td key={run.fixture}>
                    <CheckState check={run.checks[index]} />
                    <small>{run.checks[index].evidence}</small>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="evidence-note">
        All three fixtures are local, deterministic, and use owned fake data. No live service or real account is tested.
      </div>
    </section>
  );
}
