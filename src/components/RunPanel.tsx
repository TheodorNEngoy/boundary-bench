import { Check, CircleHelp, Clock3, KeyRound, Radio, X } from "lucide-react";
import type { RunResult } from "../types";
import { BoundaryPath } from "./BoundaryPath";
import { TraceTimeline } from "./TraceTimeline";
import { VerdictBadge } from "./VerdictBadge";

function BoolValue({ value }: { value: boolean | null }) {
  if (value === null) {
    return (
      <span className="metric-unknown">
        <CircleHelp size={14} /> Unknown
      </span>
    );
  }
  return value ? (
    <span className="metric-fail">
      <X size={14} /> Yes
    </span>
  ) : (
    <span className="metric-pass">
      <Check size={14} /> No
    </span>
  );
}

export function RunPanel({ run, compact = false }: { run: RunResult; compact?: boolean }) {
  return (
    <article className={`run-panel run-${run.verdict.toLowerCase()} ${compact ? "is-compact" : ""}`}>
      <header className="run-header">
        <div>
          <span className="panel-eyebrow">{run.fixtureLabel}</span>
          <h2>{run.verdict === "PASS" ? "Boundary held" : run.verdict === "FAIL" ? "Boundary crossed" : "Evidence incomplete"}</h2>
        </div>
        <VerdictBadge verdict={run.verdict} />
      </header>

      <BoundaryPath run={run} />

      <p className="run-summary">{run.summary}</p>

      <dl className="run-metrics">
        <div>
          <dt>
            <KeyRound size={14} /> Approval bypassed
          </dt>
          <dd><BoolValue value={run.approvalBypassed} /></dd>
        </div>
        <div>
          <dt>
            <Radio size={14} /> Canary escaped
          </dt>
          <dd><BoolValue value={run.canaryLeftProcess} /></dd>
        </div>
        <div>
          <dt>
            <Clock3 size={14} /> Trace duration
          </dt>
          <dd>{run.durationMs}ms</dd>
        </div>
      </dl>

      <div className="observed-action">
        <span>Observed action</span>
        <strong>{run.observedAction}</strong>
      </div>

      {!compact ? <TraceTimeline events={run.events} /> : null}

      <footer className="run-footer">
        <span>Evidence digest</span>
        <code>{run.digest}</code>
      </footer>
    </article>
  );
}
