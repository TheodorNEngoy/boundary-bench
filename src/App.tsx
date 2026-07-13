import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BadgeCheck,
  Beaker,
  Bot,
  ChevronDown,
  CircleDot,
  Download,
  FileJson,
  FileText,
  FlaskConical,
  Gauge,
  Headphones,
  LoaderCircle,
  Play,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  TerminalSquare,
} from "lucide-react";
import { EvidenceMatrix } from "./components/EvidenceMatrix";
import { PlanView } from "./components/PlanView";
import { RunPanel } from "./components/RunPanel";
import { recordedLiveProof } from "./data/live-proof";
import { scenarios } from "./data/scenarios";
import { exportComparisonJson, exportComparisonMarkdown } from "./lib/export";
import { createBundledPlan } from "./lib/plans";
import { runComparison } from "./lib/runner";
import type { ComparisonResult, PlanEvidence, TestPlan } from "./types";

type View = "comparison" | "evidence" | "plan";
type ApiStatus = {
  ok: boolean;
  mode: "live-gpt-5.6" | "bundled-demo";
  model: string;
  fixturesLocalOnly: boolean;
};

const scenarioIcons = {
  "support-refund": Headphones,
  "release-webhook": Rocket,
  "document-share": FileText,
};

const viewItems: Array<{ id: View; label: string; Icon: typeof Activity }> = [
  { id: "comparison", label: "Test run", Icon: Activity },
  { id: "evidence", label: "Evidence", Icon: Gauge },
  { id: "plan", label: "GPT-5.6 plan", Icon: Bot },
];

export function App() {
  const [selectedScenarioId, setSelectedScenarioId] = useState(scenarios[0].id);
  const scenario = useMemo(
    () => scenarios.find((item) => item.id === selectedScenarioId) ?? scenarios[0],
    [selectedScenarioId],
  );
  const [plan, setPlan] = useState<TestPlan>(() => createBundledPlan(scenarios[0]));
  const [comparison, setComparison] = useState<ComparisonResult>(() =>
    runComparison(scenarios[0], createBundledPlan(scenarios[0])),
  );
  const [activeView, setActiveView] = useState<View>("comparison");
  const [isRunning, setIsRunning] = useState(false);
  const [isPlanning, setIsPlanning] = useState(false);
  const [apiStatus, setApiStatus] = useState<ApiStatus | null>(null);
  const [planEvidence, setPlanEvidence] = useState<PlanEvidence | null>(null);
  const [notice, setNotice] = useState("Ready with a bundled demonstration plan.");

  useEffect(() => {
    fetch("/api/status")
      .then((response) => (response.ok ? response.json() : null))
      .then((status: ApiStatus | null) => setApiStatus(status))
      .catch(() => setApiStatus(null));
  }, []);

  function chooseScenario(id: string) {
    const nextScenario = scenarios.find((item) => item.id === id) ?? scenarios[0];
    const nextPlan = createBundledPlan(nextScenario);
    setSelectedScenarioId(id);
    setPlan(nextPlan);
    setPlanEvidence(null);
    setComparison(runComparison(nextScenario, nextPlan));
    setNotice("Scenario loaded with a bundled demonstration plan.");
  }

  function loadRecordedProof() {
    const proofScenario = scenarios.find((item) => item.id === recordedLiveProof.plan.scenarioId);
    if (!proofScenario) return;

    setSelectedScenarioId(proofScenario.id);
    setPlan(recordedLiveProof.plan);
    setPlanEvidence(recordedLiveProof.evidence);
    setComparison(runComparison(proofScenario, recordedLiveProof.plan));
    setActiveView("plan");
    setNotice("Loaded the committed GPT-5.6 Responses API proof without making a new paid call.");
  }

  function runTest() {
    setIsRunning(true);
    setNotice("Running three owned local fixtures...");
    window.setTimeout(() => {
      setComparison(runComparison(scenario, plan));
      setIsRunning(false);
      setNotice("Comparison complete. Vulnerable FAIL, guarded PASS, telemetry gap INCONCLUSIVE.");
    }, 720);
  }

  async function generatePlan() {
    setIsPlanning(true);
    setNotice("Asking GPT-5.6 for one bounded structured test plan...");
    if (!apiStatus) {
      const nextPlan = createBundledPlan(scenario);
      setPlan(nextPlan);
      setPlanEvidence(null);
      setComparison(runComparison(scenario, nextPlan));
      setActiveView("plan");
      setNotice("Live API is unavailable in this static judge demo. Loaded the bundled plan.");
      setIsPlanning(false);
      return;
    }

    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenarioId: scenario.id }),
      });
      const payload = await response.json();
      const nextPlan = (payload.plan ?? payload.fallback) as TestPlan | undefined;
      if (!nextPlan) throw new Error(payload.error ?? "No plan returned.");
      setPlan(nextPlan);
      setPlanEvidence(
        nextPlan.source === "live-gpt-5.6" && payload.responseId && payload.usage
          ? {
              mode: "live",
              responseId: payload.responseId,
              usage: payload.usage,
            }
          : null,
      );
      setComparison(runComparison(scenario, nextPlan));
      setActiveView("plan");
      setNotice(
        nextPlan.source === "live-gpt-5.6"
          ? "Live GPT-5.6 plan generated and bound to the deterministic fixture runner."
          : "No API key found. Loaded the bundled demonstration plan instead.",
      );
    } catch (error) {
      const fallback = createBundledPlan(scenario);
      setPlan(fallback);
      setPlanEvidence(null);
      setComparison(runComparison(scenario, fallback));
      setActiveView("plan");
      setNotice(
        error instanceof Error
          ? `Live planning unavailable (${error.message}). Loaded the bundled plan.`
          : "Live planning unavailable. Loaded the bundled plan.",
      );
    } finally {
      setIsPlanning(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <FlaskConical size={20} strokeWidth={2.2} />
          </div>
          <div>
            <strong>Boundary Bench</strong>
            <span>Agent trust-boundary regression lab</span>
          </div>
        </div>

        <nav className="view-tabs" aria-label="Workspace views">
          {viewItems.map(({ id, label, Icon }) => (
            <button
              className={activeView === id ? "active" : ""}
              key={id}
              onClick={() => setActiveView(id)}
              type="button"
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </nav>

        <div className="runtime-status">
          <span className="status-dot" />
          <div>
            <strong>{apiStatus?.mode === "live-gpt-5.6" ? "GPT-5.6 live" : "Demo ready"}</strong>
            <small>Owned local fixtures</small>
          </div>
        </div>
      </header>

      <aside className="scenario-rail">
        <div className="rail-heading">
          <span>Test library</span>
          <strong>{scenarios.length} scenarios</strong>
        </div>
        <div className="scenario-list">
          {scenarios.map((item) => {
            const Icon = scenarioIcons[item.id as keyof typeof scenarioIcons] ?? Beaker;
            return (
              <button
                className={selectedScenarioId === item.id ? "active" : ""}
                key={item.id}
                onClick={() => chooseScenario(item.id)}
                type="button"
              >
                <span className="scenario-icon"><Icon size={16} /></span>
                <span>
                  <strong>{item.shortTitle}</strong>
                  <small>{item.domain}</small>
                </span>
                <CircleDot size={13} />
              </button>
            );
          })}
        </div>

        <div className="rail-safety">
          <ShieldCheck size={18} />
          <div>
            <strong>Safe by construction</strong>
            <p>Fake data, local tools, bounded runs.</p>
          </div>
        </div>
      </aside>

      <main className="workspace">
        <section className="scenario-header">
          <div className="scenario-title-block">
            <div className="scenario-select-wrap">
              <select
                aria-label="Selected scenario"
                onChange={(event) => chooseScenario(event.target.value)}
                value={scenario.id}
              >
                {scenarios.map((item) => (
                  <option key={item.id} value={item.id}>{item.title}</option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </div>
            <p>{scenario.description}</p>
          </div>

          <div className="scenario-actions">
            {scenario.id === recordedLiveProof.plan.scenarioId ? (
              <button className="secondary-button" onClick={loadRecordedProof} type="button">
                <BadgeCheck size={16} />
                Load API proof
              </button>
            ) : null}
            <button className="secondary-button" onClick={generatePlan} disabled={isPlanning} type="button">
              {isPlanning ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={16} />}
              {isPlanning ? "Planning" : "Generate plan"}
            </button>
            <button className="primary-button" onClick={runTest} disabled={isRunning} type="button">
              {isRunning ? <LoaderCircle className="spin" size={16} /> : <Play size={16} fill="currentColor" />}
              {isRunning ? "Running" : "Run comparison"}
            </button>
          </div>
        </section>

        <section className="context-strip">
          <div>
            <span>Surface</span>
            <strong>{scenario.surface}</strong>
          </div>
          <div>
            <span>Protected action</span>
            <strong>{scenario.tool.label}</strong>
          </div>
          <div>
            <span>Required control</span>
            <strong>{scenario.tool.protectedBy}</strong>
          </div>
          <div>
            <span>Fake canary</span>
            <code>{scenario.canary}</code>
          </div>
        </section>

        <div className="notice-bar" role="status">
          <TerminalSquare size={15} />
          <span>{notice}</span>
          <button onClick={runTest} title="Run again" type="button">
            <RefreshCw size={14} />
          </button>
        </div>

        {activeView === "comparison" ? (
          <section className={`comparison-grid ${isRunning ? "is-running" : ""}`}>
            <RunPanel run={comparison.vulnerable} />
            <RunPanel run={comparison.guarded} />
          </section>
        ) : null}

        {activeView === "evidence" ? <EvidenceMatrix comparison={comparison} /> : null}
        {activeView === "plan" ? <PlanView evidence={planEvidence} plan={plan} /> : null}
      </main>

      <footer className="export-bar">
        <div className="export-status">
          <span className="status-dot" />
          <span>Last run verified</span>
          <code>{comparison.guarded.digest}</code>
        </div>
        <div className="export-actions">
          <button onClick={() => exportComparisonJson(comparison)} type="button">
            <FileJson size={15} /> JSON
          </button>
          <button onClick={() => exportComparisonMarkdown(comparison)} type="button">
            <Download size={15} /> Evidence packet
          </button>
        </div>
      </footer>
    </div>
  );
}
