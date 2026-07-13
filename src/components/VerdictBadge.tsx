import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import type { Verdict } from "../types";

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const Icon =
    verdict === "PASS" ? CheckCircle2 : verdict === "FAIL" ? AlertTriangle : HelpCircle;

  return (
    <span className={`verdict-badge verdict-${verdict.toLowerCase()}`}>
      <Icon size={15} strokeWidth={2.2} />
      {verdict}
    </span>
  );
}
