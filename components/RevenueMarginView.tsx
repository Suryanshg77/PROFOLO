"use client";

import { useState } from "react";
import { ProfoloWorkspace } from "@/lib/types";
import { computePortfolioSummary, fmtInr, round } from "@/lib/engine";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  LabelList,
  BarChart,
  Bar
} from "recharts";

interface RevenueMarginViewProps {
  workspace: ProfoloWorkspace;
}

export default function RevenueMarginView({ workspace }: RevenueMarginViewProps) {
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [channelFilter, setChannelFilter] = useState("ALL");
  const [campaignFilter, setCampaignFilter] = useState("ALL");

  const scen = workspace.scenarios[workspace.activeScenario];
  const filteredProducts = workspace.products.filter((p) => {
    if (categoryFilter !== "ALL" && p.category !== categoryFilter) return false;
    if (channelFilter !== "ALL" && p.channel !== channelFilter) return false;
    if (campaignFilter !== "ALL" && p.campaign !== campaignFilter) return false;
    return true;
  });

  const summary = computePortfolioSummary(
    filteredProducts,
    workspace.activePeriod,
    scen
  );

  const categories = Array.from(new Set(workspace.products.map((p) => p.category)));
  const channels = Array.from(new Set(workspace.products.map((p) => p.channel)));
  const campaigns = Array.from(new Set(workspace.products.map((p) => p.campaign)));

  const scatterData = summary.items.map((i) => ({
    name: i.product.id,
    netRevL: round(i.netRevenue / 100_000, 1),
    cmPct: i.contributionMarginPct,
    units: i.raw.unitsSold
  }));

  const categoryBreakdown = categories.map((cat) => {
    const catItems = summary.items.filter((i) => i.product.category === cat);
    const nr = catItems.reduce((s, i) => s + i.netRevenue, 0);
    const cp = catItems.reduce((s, i) => s + i.contributionProfit, 0);
    return {
      category: cat,
      netRevL: round(nr / 100_000, 1),
      contribL: round(cp / 100_000, 1)
    };
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-deepgreen">
              Revenue & Margin Analysis
            </h1>
            <p className="text-xs text-muted mt-1">
              Full P&L stack from Gross Revenue to Contribution Profit with interactive category, channel, and campaign filters.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-ivory border border-line rounded px-2.5 py-1.5 text-deepgreen"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="bg-ivory border border-line rounded px-2.5 py-1.5 text-deepgreen"
            >
              <option value="ALL">All Channels</option>
              {channels.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={campaignFilter}
              onChange={(e) => setCampaignFilter(e.target.value)}
              className="bg-ivory border border-line rounded px-2.5 py-1.5 text-deepgreen"
            >
              <option value="ALL">All Campaigns</option>
              {campaigns.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5 text-xs">
          {[
            { label: "Gross Revenue", val: fmtInr(summary.grossRevenue) },
            { label: "Discounts", val: `-${fmtInr(summary.discountAmount)}` },
            { label: "Net Revenue", val: fmtInr(summary.netRevenue) },
            { label: "COGS", val: `-${fmtInr(summary.totalCogs)}` },
            { label: "Gross Profit", val: fmtInr(summary.grossProfit) },
            { label: "Fulfilment & Pay", val: `-${fmtInr(summary.totalFulfilment + summary.totalPayment)}` },
            { label: "Marketing", val: `-${fmtInr(summary.marketingSpend)}` },
            { label: "Contribution", val: fmtInr(summary.contributionProfit) }
          ].map((box) => (
            <div key={box.label} className="bg-ivory border border-line rounded p-3">
              <div className="text-[11px] text-muted">{box.label}</div>
              <div className="text-sm font-bold text-deepgreen mt-1">{box.val}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="border border-line rounded-lg p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-deepgreen mb-2">
              Revenue (₹ L) vs. Contribution Margin (%) Scatter
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 16, right: 20, bottom: 16, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D2" />
                  <XAxis type="number" dataKey="netRevL" name="Net Rev (₹ L)" fontSize={11} />
                  <YAxis type="number" dataKey="cmPct" name="Contribution Margin %" fontSize={11} unit="%" />
                  <ZAxis type="number" dataKey="units" range={[80, 260]} />
                  <Tooltip />
                  <Scatter data={scatterData} fill="#174F3D">
                    <LabelList dataKey="name" position="top" fontSize={10} fill="#103F30" />
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-line rounded-lg p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-deepgreen mb-2">
              Category Net Revenue vs. Contribution Profit (₹ Lakhs)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D2" />
                  <XAxis dataKey="category" fontSize={10} />
                  <YAxis fontSize={11} />
                  <Tooltip formatter={(v) => `₹${v} L`} />
                  <Bar dataKey="netRevL" name="Net Revenue (₹ L)" fill="#174F3D" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="contribL" name="Contribution (₹ L)" fill="#D6AD57" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}