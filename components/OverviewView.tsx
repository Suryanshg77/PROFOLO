"use client";

import { NavPageId, PeriodId, ProfoloWorkspace } from "@/lib/types";
import { PERIOD_OPTIONS } from "@/lib/data";
import {
  computeMarginWalk,
  computePortfolioSummary,
  fmtInr,
  round,
  safeDiv
} from "@/lib/engine";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from "recharts";
import { AlertTriangle, ArrowRight } from "lucide-react";

interface OverviewViewProps {
  workspace: ProfoloWorkspace;
  onNavigate: (id: NavPageId) => void;
}

export default function OverviewView({
  workspace,
  onNavigate
}: OverviewViewProps) {
  const scen = workspace.scenarios[workspace.activeScenario];
  const curr = computePortfolioSummary(workspace.products, workspace.activePeriod, scen);
  const prevPeriod: PeriodId =
    workspace.activePeriod === "2026-01"
      ? "2025-12"
      : workspace.activePeriod === "2025-12"
      ? "2025-11"
      : "2025-11";
  const prev = computePortfolioSummary(workspace.products, prevPeriod, scen);
  const walk = computeMarginWalk(workspace.products, prevPeriod, workspace.activePeriod, scen);

  const revGrowth = round(safeDiv(curr.netRevenue - prev.netRevenue, prev.netRevenue) * 100, 1);
  const gpGrowth = round(safeDiv(curr.grossProfit - prev.grossProfit, prev.grossProfit) * 100, 1);
  const contribGrowth = round(
    safeDiv(curr.contributionProfit - prev.contributionProfit, Math.abs(prev.contributionProfit)) * 100,
    1
  );
  const mktGrowth = round(safeDiv(curr.marketingSpend - prev.marketingSpend, prev.marketingSpend) * 100, 1);

  const trendData = PERIOD_OPTIONS.map((p) => {
    const s = computePortfolioSummary(workspace.products, p.id, scen);
    return {
      period: p.label,
      netRevCr: round(s.netRevenue / 10_000_000, 2),
      grossProfitCr: round(s.grossProfit / 10_000_000, 2),
      contribCr: round(s.contributionProfit / 10_000_000, 2)
    };
  });

  const topProducts = [...curr.items]
    .sort((a, b) => b.contributionProfit - a.contributionProfit)
    .slice(0, 4);
  const lowMarginAlerts = curr.items
    .filter((i) => i.contributionMarginPct < 10)
    .sort((a, b) => a.contributionProfit - b.contributionProfit);

  const kpis = [
    {
      label: "Total Gross Revenue",
      value: fmtInr(curr.grossRevenue),
      delta: `Discounts: ${curr.discountPct}%`,
      positive: true
    },
    {
      label: "Net Revenue",
      value: fmtInr(curr.netRevenue),
      delta: `${revGrowth >= 0 ? "+" : ""}${revGrowth}% vs prior`,
      positive: revGrowth >= 0
    },
    {
      label: "Gross Profit & Margin",
      value: `${fmtInr(curr.grossProfit)} (${curr.grossMarginPct}%)`,
      delta: `${gpGrowth >= 0 ? "+" : ""}${gpGrowth}% vs prior`,
      positive: gpGrowth >= 0
    },
    {
      label: "Contribution Profit & Margin",
      value: `${fmtInr(curr.contributionProfit)} (${curr.contributionMarginPct}%)`,
      delta: `${contribGrowth >= 0 ? "+" : ""}${contribGrowth}% vs prior`,
      positive: contribGrowth >= 0
    },
    {
      label: "Marketing Expenditure",
      value: fmtInr(curr.marketingSpend),
      delta: `${mktGrowth >= 0 ? "+" : ""}${mktGrowth}% vs prior`,
      positive: mktGrowth <= 0
    },
    {
      label: "Orders & Avg Order Value",
      value: `${curr.orders.toLocaleString("en-IN")} · ₹${curr.aov.toLocaleString("en-IN")}`,
      delta: `${curr.unitsSold.toLocaleString("en-IN")} units sold`,
      positive: true
    }
  ];

  const negativeDrivers = [...walk.drivers]
    .filter((d) => d.amount < 0)
    .sort((a, b) => a.amount - b.amount);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-deepgreen">Executive Overview</h1>
          <p className="text-xs text-muted mt-0.5">
            Understand Revenue. Diagnose Profit. Optimise Pricing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate("margin-walk")}
            className="bg-white hover:bg-champagne/30 border border-line text-deepgreen text-xs font-semibold px-3.5 py-2 rounded-md"
          >
            Inspect Margin Walk
          </button>
          <button
            type="button"
            onClick={() => onNavigate("pricing")}
            className="bg-deepgreen hover:bg-forest text-champagne text-xs font-semibold px-3.5 py-2 rounded-md"
          >
            Open Pricing Simulator
          </button>
        </div>
      </div>

      {revGrowth > 0 && contribGrowth < 0 && (
        <div className="bg-white border-l-4 border-gold border border-line rounded-md p-4 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-4 h-4 text-warn shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-deepgreen">
              Revenue-Profit Divergence Detected:
            </span>{" "}
            Net revenue rose <strong className="text-pos">+{revGrowth}%</strong> while contribution profit declined{" "}
            <strong className="text-neg">{contribGrowth}% ({fmtInr(walk.netVariance)})</strong>. Largest drag:{" "}
            <strong>{negativeDrivers[0]?.label || "Discounts"} ({fmtInr(negativeDrivers[0]?.amount || 0)})</strong>.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="bg-white border border-line rounded-lg p-4 space-y-1.5"
          >
            <div className="text-xs text-muted font-medium">{k.label}</div>
            <div className="text-xl font-bold text-deepgreen">{k.value}</div>
            <div
              className={`text-xs font-semibold ${
                k.positive ? "text-pos" : "text-neg"
              }`}
            >
              {k.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 bg-white border border-line rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-deepgreen">
              Revenue vs. Contribution Profit Trend (₹ Cr)
            </h2>
            <span className="text-[11px] text-muted">
              Scenario: {scen.name}
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D2" />
                <XAxis dataKey="period" fontSize={11} />
                <YAxis fontSize={11} unit=" Cr" />
                <Tooltip formatter={(v) => `₹${v} Cr`} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="netRevCr" name="Net Revenue (₹ Cr)" fill="#174F3D" radius={[3, 3, 0, 0]} />
                <Line type="monotone" dataKey="grossProfitCr" name="Gross Profit (₹ Cr)" stroke="#758078" strokeWidth={2} />
                <Line type="monotone" dataKey="contribCr" name="Contribution Profit (₹ Cr)" stroke="#D6AD57" strokeWidth={2.5} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-line rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-deepgreen">
              Top Contributing Products
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("products")}
              className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
            >
              All 10 SKUs <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-line text-xs">
            {topProducts.map((p) => (
              <div key={p.product.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-deepgreen">{p.product.name}</div>
                  <div className="text-[11px] text-muted">
                    Net Rev {fmtInr(p.netRevenue)} · GM {p.grossMarginPct}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-pos">{fmtInr(p.contributionProfit)}</div>
                  <div className="text-[11px] text-muted">{p.contributionMarginPct}% CM</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-line rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-bold text-deepgreen">
            Low-Margin & Negative Contribution Alerts
          </h2>
          <div className="space-y-2 text-xs">
            {lowMarginAlerts.map((item) => (
              <div
                key={item.product.id}
                className="p-2.5 rounded border border-neg/30 bg-rose-50/40 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-semibold text-deepgreen">{item.product.name}</div>
                  <div className="text-[11px] text-muted">
                    Net Rev {fmtInr(item.netRevenue)} · Disc {item.discountPct}%
                  </div>
                </div>
                <div className="text-right font-bold text-neg">
                  {fmtInr(item.contributionProfit)} ({item.contributionMarginPct}%)
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-line rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-deepgreen">Discount Impact Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-ivory border border-line rounded p-3">
              <div className="text-muted">Total Discounts</div>
              <div className="text-lg font-bold text-neg mt-0.5">
                {fmtInr(curr.discountAmount)}
              </div>
            </div>
            <div className="bg-ivory border border-line rounded p-3">
              <div className="text-muted">Avg Discount Rate</div>
              <div className="text-lg font-bold text-deepgreen mt-0.5">
                {curr.discountPct}%
              </div>
            </div>
          </div>
          <p className="text-muted leading-relaxed">
            Discounts absorbed <strong>{round(safeDiv(curr.discountAmount, curr.grossProfit) * 100, 1)}%</strong> of gross profit value in the active period.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("discounts")}
            className="text-forest font-semibold hover:underline"
          >
            Simulate Discount Reduction →
          </button>
        </div>

        <div className="bg-white border border-line rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-deepgreen">Marketing Efficiency Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-ivory border border-line rounded p-3">
              <div className="text-muted">Blended ROAS</div>
              <div className="text-lg font-bold text-deepgreen mt-0.5">
                {round(safeDiv(curr.netRevenue, curr.marketingSpend), 2)}x
              </div>
            </div>
            <div className="bg-ivory border border-line rounded p-3">
              <div className="text-muted">Mkt % of Net Rev</div>
              <div className="text-lg font-bold text-warn mt-0.5">
                {round(safeDiv(curr.marketingSpend, curr.netRevenue) * 100, 1)}%
              </div>
            </div>
          </div>
          <p className="text-muted leading-relaxed">
            High blended ROAS masks negative post-marketing contribution on heavy-discount Marketplace and Meta campaigns.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("marketing")}
            className="text-forest font-semibold hover:underline"
          >
            Audit Campaign Profitability →
          </button>
        </div>
      </div>
    </div>
  );
}