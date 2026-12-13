"use client";

import { useState } from "react";
import { ProductPeriodMetric, ProfoloWorkspace } from "@/lib/types";
import { PERIOD_OPTIONS } from "@/lib/data";
import { computePortfolioSummary, computeProductPeriod, fmtInr } from "@/lib/engine";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import { AlertTriangle, Save } from "lucide-react";

interface ProductsViewProps {
  workspace: ProfoloWorkspace;
  onUpdateWorkspace: (next: ProfoloWorkspace) => void;
}

export default function ProductsView({
  workspace,
  onUpdateWorkspace
}: ProductsViewProps) {
  const scen = workspace.scenarios[workspace.activeScenario];
  const portfolio = computePortfolioSummary(
    workspace.products,
    workspace.activePeriod,
    scen
  );

  const [sortBy, setSortBy] = useState<
    "contributionProfit" | "netRevenue" | "grossMarginPct" | "contributionMarginPct"
  >("contributionProfit");
  const [selectedId, setSelectedId] = useState<string>(workspace.products[0].id);
  const [savedMsg, setSavedMsg] = useState(false);

  const sorted = [...portfolio.items].sort((a, b) => b[sortBy] - a[sortBy]);
  const selected =
    portfolio.items.find((i) => i.product.id === selectedId) || portfolio.items[0];
  const basePeriodData = selected.product.periods[workspace.activePeriod];

  const updateSelectedField = (patch: Partial<ProductPeriodMetric>) => {
    const nextProducts = workspace.products.map((p) => {
      if (p.id !== selected.product.id) return p;
      return {
        ...p,
        periods: {
          ...p.periods,
          [workspace.activePeriod]: {
            ...p.periods[workspace.activePeriod],
            ...patch
          }
        }
      };
    });
    onUpdateWorkspace({
      ...workspace,
      products: nextProducts,
      updatedAt: new Date().toISOString()
    });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 1800);
  };

  const skuTrend = PERIOD_OPTIONS.map((p) => {
    const m = computeProductPeriod(selected.product, p.id, scen);
    return {
      period: p.label,
      netRevL: Number((m.netRevenue / 100_000).toFixed(2)),
      contribL: Number((m.contributionProfit / 100_000).toFixed(2)),
      cmPct: m.contributionMarginPct
    };
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-deepgreen">
              Product Profitability Engine (10 SKUs)
            </h1>
            <p className="text-xs text-muted mt-1">
              Click any product row to inspect its exact unit-to-contribution derivation or edit base-period assumptions.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted">Rank by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-ivory border border-line rounded px-2.5 py-1.5 font-semibold text-deepgreen"
            >
              <option value="contributionProfit">Contribution Profit</option>
              <option value="netRevenue">Net Revenue</option>
              <option value="grossMarginPct">Gross Margin %</option>
              <option value="contributionMarginPct">Contribution Margin %</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border border-line rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-ivory border-b border-line text-deepgreen">
                <th className="py-2.5 px-3">Product</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Units</th>
                <th className="py-2.5 px-3 text-right">Net Rev</th>
                <th className="py-2.5 px-3 text-right">Disc %</th>
                <th className="py-2.5 px-3 text-right">Gross Margin</th>
                <th className="py-2.5 px-3 text-right">Mkt Spend</th>
                <th className="py-2.5 px-3 text-right">Contribution</th>
                <th className="py-2.5 px-3 text-right">CM %</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sorted.map((item) => {
                const isSelected = item.product.id === selected.product.id;
                const highRevLowProfit =
                  item.netRevenue >= 5_000_000 && item.contributionMarginPct < 10;
                return (
                  <tr
                    key={item.product.id}
                    onClick={() => setSelectedId(item.product.id)}
                    className={`cursor-pointer transition ${
                      isSelected ? "bg-champagne/40" : "hover:bg-ivory"
                    }`}
                  >
                    <td className="py-2.5 px-3 font-semibold text-deepgreen">
                      {item.product.id} · {item.product.name}
                    </td>
                    <td className="py-2.5 px-3 text-muted">{item.product.category}</td>
                    <td className="py-2.5 px-3 text-right">
                      {item.raw.unitsSold.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium">
                      {fmtInr(item.netRevenue)}
                    </td>
                    <td className="py-2.5 px-3 text-right">{item.discountPct}%</td>
                    <td className="py-2.5 px-3 text-right">{item.grossMarginPct}%</td>
                    <td className="py-2.5 px-3 text-right">
                      {fmtInr(item.marketingAllocation)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-bold ${
                        item.contributionProfit < 0 ? "text-neg" : "text-pos"
                      }`}
                    >
                      {fmtInr(item.contributionProfit)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-semibold ${
                        item.contributionMarginPct < 0 ? "text-neg" : "text-deepgreen"
                      }`}
                    >
                      {item.contributionMarginPct}%
                    </td>
                    <td className="py-2.5 px-3">
                      {item.contributionProfit < 0 ? (
                        <span className="px-2 py-0.5 rounded bg-rose-50 text-neg border border-neg/30 text-[10px] font-semibold">
                          Negative CM
                        </span>
                      ) : highRevLowProfit ? (
                        <span className="px-2 py-0.5 rounded bg-champagne/50 text-deepgreen border border-gold text-[10px] font-semibold">
                          High-Rev Trap
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-pos border border-pos/30 text-[10px] font-semibold">
                          Healthy
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 pt-2 border-t border-line">
          <div className="xl:col-span-6 bg-ivory border border-line rounded-lg p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-deepgreen text-sm">
                Inspect & Edit: {selected.product.name} ({workspace.activePeriod})
              </h2>
              {savedMsg && (
                <span className="inline-flex items-center gap-1 text-pos font-semibold">
                  <Save className="w-3.5 h-3.5" /> Saved
                </span>
              )}
            </div>

            {selected.contributionProfit < 0 && (
              <div className="bg-rose-50 border border-neg/40 text-neg p-2.5 rounded flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Negative contribution alert: every unit sold currently erodes portfolio profit after marketing.
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="text-muted block mb-1">List Price (₹)</label>
                <input
                  type="number"
                  min={1}
                  value={basePeriodData.listPrice}
                  onChange={(e) =>
                    updateSelectedField({ listPrice: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-muted block mb-1">Discount / Unit (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={basePeriodData.discountPerUnit}
                  onChange={(e) =>
                    updateSelectedField({ discountPerUnit: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-muted block mb-1">Units Sold</label>
                <input
                  type="number"
                  min={0}
                  value={basePeriodData.unitsSold}
                  onChange={(e) =>
                    updateSelectedField({ unitsSold: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-muted block mb-1">Unit COGS (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={basePeriodData.unitCost}
                  onChange={(e) =>
                    updateSelectedField({ unitCost: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-muted block mb-1">Fulfilment / Unit (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={basePeriodData.fulfilmentPerUnit}
                  onChange={(e) =>
                    updateSelectedField({
                      fulfilmentPerUnit: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-muted block mb-1">Marketing Alloc (₹)</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={basePeriodData.marketingAllocation}
                  onChange={(e) =>
                    updateSelectedField({
                      marketingAllocation: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
            </div>

            <div className="bg-white border border-line rounded p-3 space-y-1 text-[11px] font-mono">
              <div>Gross Rev = ₹{selected.raw.listPrice} × {selected.raw.unitsSold} = {fmtInr(selected.grossRevenue)}</div>
              <div>Net Rev = {fmtInr(selected.grossRevenue)} − {fmtInr(selected.discountAmount)} = {fmtInr(selected.netRevenue)}</div>
              <div>Gross Profit = {fmtInr(selected.netRevenue)} − {fmtInr(selected.totalCogs)} = {fmtInr(selected.grossProfit)} ({selected.grossMarginPct}%)</div>
              <div className="font-bold text-deepgreen">
                Contribution = {fmtInr(selected.grossProfit)} − {fmtInr(selected.totalFulfilment)} − {fmtInr(selected.totalPayment)} − {fmtInr(selected.marketingAllocation)} = {fmtInr(selected.contributionProfit)} ({selected.contributionMarginPct}%)
              </div>
            </div>
          </div>

          <div className="xl:col-span-6 border border-line rounded-lg p-4 space-y-2">
            <h2 className="text-sm font-bold text-deepgreen">
              3-Month SKU Trajectory — {selected.product.name} (₹ Lakhs)
            </h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={skuTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D2" />
                  <XAxis dataKey="period" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip formatter={(v) => `₹${v} L`} />
                  <Line type="monotone" dataKey="netRevL" name="Net Revenue (₹ L)" stroke="#174F3D" strokeWidth={2} />
                  <Line type="monotone" dataKey="contribL" name="Contribution (₹ L)" stroke="#D6AD57" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}