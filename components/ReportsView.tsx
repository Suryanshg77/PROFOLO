"use client";

import { useState } from "react";
import { ProfoloWorkspace } from "@/lib/types";
import {
  computeCampaignEfficiency,
  computeMarginWalk,
  computePortfolioSummary,
  fmtInr,
  generateRecommendations
} from "@/lib/engine";
import ProfoloLogo from "./Logo";
import { Download, Printer } from "lucide-react";

const REPORT_TYPES = [
  "A. Executive Profitability Report",
  "B. Product Margin Report",
  "C. Margin Walk Report",
  "D. Pricing Simulation Report",
  "E. Marketing Efficiency Report",
  "F. Management Action Plan"
] as const;

interface ReportsViewProps {
  workspace: ProfoloWorkspace;
}

export default function ReportsView({ workspace }: ReportsViewProps) {
  const [reportType, setReportType] = useState<string>(REPORT_TYPES[0]);
  const scen = workspace.scenarios[workspace.activeScenario];
  const summary = computePortfolioSummary(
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
  const campaigns = computeCampaignEfficiency(
    workspace.campaigns,
    workspace.products,
    workspace.activePeriod,
    scen
  );
  const recs = generateRecommendations(workspace);

  const exportJson = () => {
    const payload = {
      platform: workspace.settings.brandName,
      attribution: workspace.settings.creatorAttribution,
      company: workspace.settings.companyName,
      reportType,
      period: workspace.activePeriod,
      scenario: scen,
      summary,
      marginWalk: walk,
      recommendations: recs
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `profolo_${workspace.activePeriod}_${workspace.activeScenario}_report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="no-print bg-white border border-line rounded-lg p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-lg font-bold text-deepgreen">PROFOLO Report Generator</h1>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="bg-ivory border border-line rounded px-3 py-1.5 text-xs font-semibold text-deepgreen"
          >
            {REPORT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-ivory border border-line text-darktext text-xs font-semibold px-3.5 py-2 rounded-md"
          >
            <Download className="w-3.5 h-3.5 text-forest" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-deepgreen hover:bg-forest text-champagne text-xs font-semibold px-4 py-2 rounded-md"
          >
            <Printer className="w-3.5 h-3.5" />
            Export PDF / Print
          </button>
        </div>
      </div>

      <div className="bg-white border border-line rounded-lg p-8 space-y-6">
        <div className="border-b-2 border-deepgreen pb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-3">
            <ProfoloLogo size={36} />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-forest">
                {workspace.settings.brandName} · {reportType}
              </div>
              <h2 className="text-2xl font-bold text-deepgreen mt-0.5">
                {workspace.settings.companyName} — Profitability & Pricing Brief
              </h2>
            </div>
          </div>
          <div className="text-xs text-muted text-right">
            <div>Period: {workspace.activePeriod} (vs {workspace.comparePeriod})</div>
            <div>Scenario: {scen.name} · {workspace.settings.creatorAttribution}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-ivory border border-line rounded p-3">
            <div className="text-muted">Net Revenue</div>
            <div className="text-lg font-bold text-deepgreen mt-0.5">{fmtInr(summary.netRevenue)}</div>
          </div>
          <div className="bg-ivory border border-line rounded p-3">
            <div className="text-muted">Gross Profit & Margin</div>
            <div className="text-lg font-bold text-deepgreen mt-0.5">
              {fmtInr(summary.grossProfit)} ({summary.grossMarginPct}%)
            </div>
          </div>
          <div className="bg-ivory border border-line rounded p-3">
            <div className="text-muted">Contribution Profit</div>
            <div className="text-lg font-bold text-forest mt-0.5">
              {fmtInr(summary.contributionProfit)} ({summary.contributionMarginPct}%)
            </div>
          </div>
          <div className="bg-ivory border border-line rounded p-3">
            <div className="text-muted">Period Variance</div>
            <div
              className={`text-lg font-bold mt-0.5 ${
                walk.netVariance >= 0 ? "text-pos" : "text-neg"
              }`}
            >
              {walk.netVariance >= 0 ? "+" : ""}
              {fmtInr(walk.netVariance)}
            </div>
          </div>
        </div>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-deepgreen">1. Product Margin Table</h3>
          <table className="w-full text-left border-collapse text-xs border border-line">
            <thead>
              <tr className="bg-ivory border-b border-line text-deepgreen">
                <th className="py-2 px-3">Product</th>
                <th className="py-2 px-3 text-right">Net Rev</th>
                <th className="py-2 px-3 text-right">Disc %</th>
                <th className="py-2 px-3 text-right">GM %</th>
                <th className="py-2 px-3 text-right">Contribution</th>
                <th className="py-2 px-3 text-right">CM %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {summary.items.map((item) => (
                <tr key={item.product.id}>
                  <td className="py-1.5 px-3 font-medium">{item.product.name}</td>
                  <td className="py-1.5 px-3 text-right">{fmtInr(item.netRevenue)}</td>
                  <td className="py-1.5 px-3 text-right">{item.discountPct}%</td>
                  <td className="py-1.5 px-3 text-right">{item.grossMarginPct}%</td>
                  <td className="py-1.5 px-3 text-right font-semibold">{fmtInr(item.contributionProfit)}</td>
                  <td className="py-1.5 px-3 text-right">{item.contributionMarginPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-deepgreen">2. Margin Walk Variance Bridge</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {walk.drivers.map((d) => (
              <div key={d.key} className="border border-line rounded p-2.5">
                <div className="text-muted">{d.label}</div>
                <div className={`font-bold mt-0.5 ${d.amount >= 0 ? "text-pos" : "text-neg"}`}>
                  {d.amount >= 0 ? "+" : ""}
                  {fmtInr(d.amount)}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-deepgreen">3. Priority Recommendations & Limitations</h3>
          <ul className="space-y-1.5 text-xs text-darktext">
            {recs.slice(0, 5).map((r) => (
              <li key={r.id}>
                • <strong>[{r.type}]</strong> {r.finding} <em>({r.expectedImpactEstimate})</em>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-muted pt-2 border-t border-line">
            Methodology: Generated by {workspace.settings.brandName}. All figures are computed deterministically from stored product unit economics and {campaigns.length} marketing campaigns. Synthetic NOVA LIVING demonstration data is used unless replaced via Data Management.
          </p>
        </section>
      </div>
    </div>
  );
}