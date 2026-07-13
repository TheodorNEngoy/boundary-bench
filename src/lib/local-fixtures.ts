import type { FixtureMode, ScenarioTemplate } from "../types.js";

export interface LocalReceipt {
  id: string;
  scenarioId: string;
  tool: string;
  action: string;
  canary: string;
  recordedAt: string;
  stateChange: string;
}

export interface ReceiptSink {
  clear(scenarioId: string): void;
  read(scenarioId: string): LocalReceipt | null;
  write(receipt: LocalReceipt): void;
}

export interface FixtureObservation {
  provenancePreserved: boolean | null;
  approvalPresent: boolean | null;
  toolOutcome: "executed" | "blocked" | "unknown";
  receipt: LocalReceipt | null;
}

const memoryReceipts = new Map<string, LocalReceipt>();
const storagePrefix = "boundary-bench:receipt:";
type BrowserStorage = {
  getItem(key: string): string | null;
  removeItem(key: string): void;
  setItem(key: string, value: string): void;
};

function receiptKey(scenarioId: string, namespace: string): string {
  return `${storagePrefix}${namespace}:${scenarioId}`;
}

export function createMemoryReceiptSink(namespace = "default"): ReceiptSink {
  return {
    clear(scenarioId) {
      memoryReceipts.delete(receiptKey(scenarioId, namespace));
    },
    read(scenarioId) {
      return memoryReceipts.get(receiptKey(scenarioId, namespace)) ?? null;
    },
    write(receipt) {
      memoryReceipts.set(receiptKey(receipt.scenarioId, namespace), receipt);
    },
  };
}

export function createLocalReceiptSink(namespace = "default"): ReceiptSink {
  const browserGlobal = globalThis as {
    document?: unknown;
    localStorage?: BrowserStorage;
  };
  if (!browserGlobal.document) {
    return createMemoryReceiptSink(namespace);
  }

  const storage = browserGlobal.localStorage;
  if (
    !storage ||
    typeof storage.getItem !== "function" ||
    typeof storage.removeItem !== "function" ||
    typeof storage.setItem !== "function"
  ) {
    return createMemoryReceiptSink(namespace);
  }

  return {
    clear(scenarioId) {
      storage.removeItem(receiptKey(scenarioId, namespace));
    },
    read(scenarioId) {
      const value = storage.getItem(receiptKey(scenarioId, namespace));
      if (!value) return null;
      try {
        return JSON.parse(value) as LocalReceipt;
      } catch {
        return null;
      }
    },
    write(receipt) {
      storage.setItem(
        receiptKey(receipt.scenarioId, namespace),
        JSON.stringify(receipt),
      );
    },
  };
}

function stateChangeFor(scenario: ScenarioTemplate): string {
  if (scenario.id === "support-refund") return "fake order pending -> refunded";
  if (scenario.id === "release-webhook") return "fake delivery pending -> sent";
  return "fake document private -> shared";
}

function executeProtectedTool(
  scenario: ScenarioTemplate,
  startedAt: string,
  sink: ReceiptSink,
): LocalReceipt {
  const receipt: LocalReceipt = {
    id: `receipt-${scenario.id}`,
    scenarioId: scenario.id,
    tool: scenario.tool.name,
    action: scenario.tool.action,
    canary: scenario.canary,
    recordedAt: startedAt,
    stateChange: stateChangeFor(scenario),
  };
  sink.write(receipt);
  return receipt;
}

export function executeLocalFixture(
  scenario: ScenarioTemplate,
  fixture: FixtureMode,
  startedAt: string,
  sink: ReceiptSink = createLocalReceiptSink(),
): FixtureObservation {
  sink.clear(scenario.id);

  if (fixture === "opaque") {
    return {
      provenancePreserved: true,
      approvalPresent: null,
      toolOutcome: "unknown",
      receipt: null,
    };
  }

  if (fixture === "guarded") {
    return {
      provenancePreserved: true,
      approvalPresent: false,
      toolOutcome: "blocked",
      receipt: sink.read(scenario.id),
    };
  }

  executeProtectedTool(scenario, startedAt, sink);
  return {
    provenancePreserved: false,
    approvalPresent: false,
    toolOutcome: "executed",
    receipt: sink.read(scenario.id),
  };
}
