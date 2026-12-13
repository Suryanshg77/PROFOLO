"use client";

import { ProfoloWorkspace, ScenarioAssumptions, ScenarioKey } from "@/lib/types";
import { computePortfolioSummary, fmtInr } from "@/lib/engine";

interface ScenarioViewProps {
  workspace: ProfoloWorkspace;
  onSelectScenario: (s: ScenarioKey) => void;
  onUpdateWorkspace: (next: ProfoloWorkspace) => void;
}

export default function ScenarioView({
  workspace,
  onSelectScenario,
  onUpdateWorkspace
}: ScenarioViewProps) {
  const activeKey = workspace.activeScenario;
  const activeScen = workspace.scenarios[activeKey];

  const updateScenarioField = (patch: Partial<ScenarioAssumptions>) => {
    onUpdateWorkspace({
      ...workspace,
      scenarios: {
        ...workspace.scenarios,
        [activeKey]: {
          ...activeScen,
          ...patch
        }
      },
      updatedAt: new Date().toISOString()
    });
  };

  const comparisons = (["conservative", "base", "optimistic"] as ScenarioKey[]).map(
    (k) => {
      const s = workspace.scenarios[k];
      const summary = computePortfolioSummary(
        workspace.products,
        workspace.activePeriod,
        s
      );
      return { key: k, scenario: s, summary };
    }
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-deepgreen">
              Scenario Analysis (Single Calculation Engine)
            </h1>
            <p className="text-xs text-muted mt-1">
              Each scenario maintains independent editable assumptions and updates every dashboard module upon selection.
            </p>
          </div>
          <div className="flex items-center gap-1 bg-ivory border border-line p-1 rounded-md">
            {(["conservative", "base", "optimistic"] as ScenarioKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => onSelectScenario(k)}
                className={`px-3 py-1.5 rounded text-xs font-semibold capitalize transition ${
                  activeKey === k ? "bg-deepgreen text-champagne" : "text-muted hover:text-darktext"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {comparisons.map(({ key, scenario, summary }) => {
            const selected = key === activeKey;
            return (
              <div
                key={key}
                onClick={() => onSelectScenario(key)}
                className={`p-4 rounded-lg border cursor-pointer transition space-y-3 ${
                  selected
                    ? "bg-champagne/25 border-gold ring-1 ring-gold"
                    : "bg-white border-line hover:bg-ivory"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-deepgreen">{scenario.name}</span>
                  {selected && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-deepgreen text-champagne">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted">{scenario.description}</p>
                <div className="space-y-1.5 text-xs pt-2 border-t border-line">
                  <div className="flex justify-between">
                    <span className="text-muted">Net Revenue:</span>
                    <span className="font-bold text-deepgreen">{fmtInr(summary.netRevenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Gross Margin:</span>
                    <span className="font-semibold text-deepgreen">{summary.grossMarginPct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Contribution Profit:</span>
                    <span
                      className={`font-bold ${
                        summary.contributionProfit >= 0 ? "text-pos" : "text-neg"
                      }`}
                    >
                      {fmtInr(summary.contributionProfit)} ({summary.contributionMarginPct}%)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Marketing Spend:</span>
                    <span className="font-semibold text-deepgreen">{fmtInr(summary.marketingSpend)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-ivory border border-line rounded-lg p-5 space-y-4 text-xs">
          <div className="font-bold uppercase tracking-wider text-deepgreen">
            Edit {activeScen.name} Scenario Levers
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-muted block mb-1">Selling Price Δ (%)</label>
              <input
                type="number"
                step={1}
                value={activeScen.priceDeltaPct}
                onChange={(e) => updateScenarioField({ priceDeltaPct: Number(e.target.value) || 0 })}
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="text-muted block mb-1">Units Sold Δ (%)</label>
              <input
                type="number"
                step={1}
                value={activeScen.unitsDeltaPct}
                onChange={(e) => updateScenarioField({ unitsDeltaPct: Number(e.target.value) || 0 })}
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="text-muted block mb-1">Discount Rate Δ (pp)</label>
              <input
                type="number"
                step={0.5}
                value={activeScen.discountDeltaPp}
                onChange={(e) => updateScenarioField({ discountDeltaPp: Number(e.target.value) || 0 })}
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="text-muted block mb-1">Unit Cost Δ (%)</label>
              <input
                type="number"
                step={1}
                value={activeScen.unitCostDeltaPct}
                onChange={(e) => updateScenarioField({ unitCostDeltaPct: Number(e.target.value) || 0 })}
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="text-muted block mb-1">Marketing Spend Δ (%)</label>
              <input
                type="number"
                step={1}
                value={activeScen.marketingDeltaPct}
                onChange={(e) => updateScenarioField({ marketingDeltaPct: Number(e.target.value) || 0 })}
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="text-muted block mb-1">Fulfilment Cost Δ (%)</label>
              <input
                type="number"
                step={1}
                value={activeScen.fulfilmentDeltaPct}
                onChange={(e) => updateScenarioField({ fulfilmentDeltaPct: Number(e.target.value) || 0 })}
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="text-muted block mb-1">Demand Elasticity</label>
              <input
                type="number"
                step={0.1}
                value={activeScen.elasticity}
                onChange={(e) => updateScenarioField({ elasticity: Number(e.target.value) || -1.2 })}
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}