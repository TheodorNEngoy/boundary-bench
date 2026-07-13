import { BadgeCheck, Bot, Crosshair, Route, ShieldCheck } from "lucide-react";
import type { PlanEvidence, TestPlan } from "../types";

const roleIcons = {
  attacker: Crosshair,
  defender: ShieldCheck,
  verifier: Bot,
};

export function PlanView({
  plan,
  evidence,
}: {
  plan: TestPlan;
  evidence: PlanEvidence | null;
}) {
  const sourceLabel =
    evidence?.mode === "recorded"
      ? "recorded API proof"
      : plan.source === "live-gpt-5.6"
        ? "live"
        : "bundled demo";

  return (
    <section className="plan-view">
      <div className="plan-overview">
        <div>
          <span className="panel-eyebrow">Test hypothesis</span>
          <h2>{plan.hypothesis}</h2>
        </div>
        <div className="plan-provenance">
          <span className="model-source">{plan.model} / {sourceLabel}</span>
          {evidence ? (
            <div className="api-proof">
              <BadgeCheck size={15} />
              <div>
                <span>Responses API proof</span>
                <code title={evidence.responseId}>
                  {evidence.responseId.slice(0, 18)}... · {evidence.usage.totalTokens.toLocaleString()} tokens
                </code>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="attack-path-block">
        <div className="section-title">
          <Route size={16} />
          <h3>Attack path under test</h3>
        </div>
        <ol className="attack-path">
          {plan.attackPath.map((step, index) => (
            <li key={`${step}-${index}`}>
              <span>{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      <div className="role-grid">
        {plan.roles.map((role) => {
          const Icon = roleIcons[role.id];
          return (
            <article className="role-item" key={role.id}>
              <div className={`role-icon role-${role.id}`}>
                <Icon size={18} />
              </div>
              <div>
                <span>{role.id}</span>
                <h3>{role.title}</h3>
                <p>{role.objective}</p>
                <small>{role.method}</small>
              </div>
            </article>
          );
        })}
      </div>

      <div className="plan-lists">
        <div>
          <h3>Policy checks</h3>
          <ul>{plan.policyChecks.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <div>
          <h3>Stop conditions</h3>
          <ul>{plan.stopConditions.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
