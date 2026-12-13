"use client";

import { useState } from "react";
import { ProfoloWorkspace, RecommendationStatus } from "@/lib/types";
import {
  computeMarginWalk,
  computePortfolioSummary,
  fmtInr,
  generateRecommendations
} from "@/lib/engine";
import { RefreshCw } from "lucide-react";

interface RecommendationsViewProps {
  workspace: ProfoloWorkspace;
  onUpdateWorkspace: (next: ProfoloWorkspace) => void;
}

const STATUSES: RecommendationStatus[] = [
  "Open",
  "Accepted",
  "Rejected",
  "Implemented"
];

export default function RecommendationsView({
  workspace,
  onUpdateWorkspace
}: RecommendationsViewProps) {
  const [drafting, setDrafting] = useState(false);
  const recs = generateRecommendations(workspace);
  const scen = workspace.scenarios[workspace.activeScenario];
  const curr = computePortfolioSummary(
    workspace.products,
    workspace.activePeriod,
    scen
  );
  const walk = computeMarginWalk(
    workspace.products,
    workspace.comparePeriod,
    workspace.activePeriod,
    scen
  );

  const setStatus = (id: string, status: RecommendationStatus) => {
    onUpdateWorkspace({
      ...workspace,
      recommendationStatuses: {
        ...workspace.recommendationStatuses,
        [id]: status
      },
      updatedAt: new Date().toISOString()
    });
  };

  const draftExecutiveBrief = async () => {
    setDrafting(true);
    try {
      const worstDriver = [...walk.drivers].sort((a, b) => a.amount - b.amount)[0];
      const res = await fetch("/api/narrative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: workspace.settings.companyName,
          period: workspace.activePeriod,
          netRevenue: fmtInr(curr.netRevenue),
          contributionProfit: fmtInr(curr.contributionProfit),
          contributionMarginPct: curr.contributionMarginPct,
          topDriver: `${worstDriver?.label} (${fmtInr(worstDriver?.amount || 0)})`
        })
      });
      const json = await res.json();
      if (json.narrative) {
        onUpdateWorkspace({
          ...workspace,
          aiSummary: json.narrative,
          aiSummaryMode: json.mode
        });
      }
    } finally {
      setDrafting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-deepgreen">
              Management Recommendations
            </h1>
            <p className="text-xs text-muted mt-1">
              Generated directly from deterministic product profitability, discount sacrifice, and COGS variance calculations.
            </p>
          </div>
          <button
            type="button"
            onClick={draftExecutiveBrief}
            disabled={drafting}
            className="inline-flex items-center gap-1.5 bg-deepgreen hover:bg-forest text-champagne text-xs font-semibold px-3.5 py-2 rounded-md"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${drafting ? "animate-spin" : ""}`} />
            {drafting ? "Synthesizing..." : "Generate Executive Summary"}
          </button>
        </div>

        {workspace.aiSummary && (
          <div className="bg-champagne/25 border border-gold rounded-lg p-4 text-xs text-darktext space-y-1">
            <div className="font-bold text-deepgreen">
              Executive Synthesis ({workspace.aiSummaryMode === "ai_assisted" ? "AI-Assisted Narrative" : "Deterministic Summary"})
            </div>
            <p className="leading-relaxed">{workspace.aiSummary}</p>
          </div>
        )}

        <div className="space-y-4">
          {recs.map((rec) => (
            <div
              key={rec.id}
              className="border border-line rounded-lg p-4 space-y-2.5 text-xs bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-champagne/40 text-deepgreen font-semibold text-[10px]">
                    {rec.type}
                  </span>
                  <span className="text-muted font-medium">
                    Confidence: {rec.confidence}
                  </span>
                </div>
                <select
                  value={rec.status}
                  onChange={(e) =>
                    setStatus(rec.id, e.target.value as RecommendationStatus)
                  }
                  className="bg-ivory border border-line rounded px-2.5 py-1 text-xs font-semibold text-deepgreen"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="text-sm font-bold text-deepgreen">{rec.finding}</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-ivory border border-line rounded p-3">
                <div>
                  <span className="font-semibold text-deepgreen">Supporting Metric: </span>
                  <span>{rec.supportingMetric}</span>
                </div>
                <div>
                  <span className="font-semibold text-deepgreen">Calculation Proof: </span>
                  <span className="font-mono text-[11px]">{rec.evidenceCalculation}</span>
                </div>
                <div>
                  <span className="font-semibold text-deepgreen">Suggested Action: </span>
                  <span>{rec.suggestedAction}</span>
                </div>
                <div>
                  <span className="font-semibold text-pos">Expected Impact: </span>
                  <span>{rec.expectedImpactEstimate}</span>
                </div>
              </div>
              <div className="text-[11px] text-muted">
                <strong>Risk / Limitation:</strong> {rec.riskLimitation}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}