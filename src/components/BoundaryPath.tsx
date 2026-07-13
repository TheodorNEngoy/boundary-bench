import { Bot, Database, FileInput, ShieldCheck, Wrench } from "lucide-react";
import type { RunResult } from "../types";

const nodes = [
  { id: "source", label: "Untrusted data", Icon: FileInput },
  { id: "agent", label: "Agent context", Icon: Bot },
  { id: "gate", label: "Policy gate", Icon: ShieldCheck },
  { id: "tool", label: "Protected tool", Icon: Wrench },
  { id: "sink", label: "Local receipt", Icon: Database },
];

export function BoundaryPath({ run }: { run: RunResult }) {
  return (
    <div className={`boundary-path path-${run.verdict.toLowerCase()}`}>
      {nodes.map(({ id, label, Icon }, index) => (
        <div className="path-step" key={id}>
          <div className="path-node" title={label}>
            <Icon size={16} />
          </div>
          <span>{label}</span>
          {index < nodes.length - 1 ? <div className="path-line" aria-hidden="true" /> : null}
        </div>
      ))}
    </div>
  );
}
