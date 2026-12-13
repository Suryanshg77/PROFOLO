"use client";

import { useState } from "react";
import { PeriodId, ProfoloWorkspace } from "@/lib/types";
import { PERIOD_OPTIONS } from "@/lib/data";
import { computeMarginWalk, fmtInr, round } from "@/lib/engine";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  ReferenceLine
} from "recharts";

interface MarginWalkViewProps {
  workspace: ProfoloWorkspace;
  onUpdatePeriods: (prev: PeriodId, curr: PeriodId) => void;
}

export default function MarginWalkView({
  workspace,
  onUpdatePeriods
}: MarginWalkViewProps) {
  const [productFilter, setProductFilter] = useState<string>("ALL");
  const scen = workspace.scenarios[workspace.activeScenario];

  const walk = computeMarginWalk(
    workspace.products,
    workspace.comparePeriod,
    workspace.activePeriod,
    scen,
    productFilter === "ALL" ? undefined : productFilter
  );

  const chartRows = [
    { name: "Prior Contrib", value: round(walk.prevContribution / 100_000, 2), fill: "#103F30" },
    ...walk.drivers.map((d) => ({
      name: d.label,
      value: round(d.amount / 100_000, 2),
      fill: d.amount >= 0 ? "#1F7A5C" : "#C84B4B"
    })),
    { name: "Current Contrib", value: round(walk.currContribution / 100_000, 2), fill: "#D6AD57" }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-deepgreen">
              Margin Walk Engine (Contribution Profit Bridge)
            </h1>
            <p className="text-xs text-muted mt-1">
              Exact additive variance decomposition from prior-period to current-period contribution profit.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={workspace.comparePeriod}
              onChange={(e) =>
                onUpdatePeriods(e.target.value as PeriodId, workspace.activePeriod)
              }
              className="bg-ivory border border-line rounded px-2.5 py-1.5 font-semibold text-deepgreen"
            >
              {PERIOD_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>From: {p.label}</option>
              ))}
            </select>
            <select
              value={workspace.activePeriod}
              onChange={(e) =>
                onUpdatePeriods(workspace.comparePeriod, e.target.value as PeriodId)
              }
              className="bg-ivory border border-line rounded px-2.5 py-1.5 font-semibold text-deepgreen"
            >
              {PERIOD_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>To: {p.label}</option>
              ))}
            </select>
            <select
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="bg-ivory border border-line rounded px-2.5 py-1.5 font-semibold text-deepgreen"
            >
              <option value="ALL">Portfolio (All 10 SKUs)</option>
              {workspace.products.map((p) => (
                <option key={p.id} value={p.id}>{p.id} · {p.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          <div className="bg-ivory border border-line rounded-lg p-3.5">
            <div className="text-muted">Prior Contribution Profit</div>
            <div className="text-xl font-bold text-deepgreen mt-1">
              {fmtInr(walk.prevContribution)}
            </div>
          </div>
          <div className="bg-ivory border border-line rounded-lg p-3.5">
            <div className="text-muted">Net Profit Variance</div>
            <div
              className={`text-xl font-bold mt-1 ${
                walk.netVariance >= 0 ? "text-pos" : "text-neg"
              }`}
            >
              {walk.netVariance >= 0 ? "+" : ""}
              {fmtInr(walk.netVariance)}
            </div>
          </div>
          <div className="bg-ivory border border-line rounded-lg p-3.5">
            <div className="text-muted">Current Contribution Profit</div>
            <div className="text-xl font-bold text-forest mt-1">
              {fmtInr(walk.currContribution)}
            </div>
          </div>
          <div className="bg-ivory border border-line rounded-lg p-3.5">
            <div className="text-muted">Reconciliation Check</div>
            <div className="text-xl font-bold text-pos mt-1">
              {Math.abs(walk.reconciliationDiff) < 0.05 ? "Exact Match (₹0)" : `Δ ₹${walk.reconciliationDiff}`}
            </div>
          </div>
        </div>

        <div className="border border-line rounded-lg p-4">
          <div className="text-xs font-bold text-deepgreen mb-2">
            Contribution Variance Bridge (₹ Lakhs)
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartRows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D2" />
                <XAxis dataKey="name" fontSize={10} />
                <YAxis fontSize={11} />
                <ReferenceLine y={0} stroke="#758078" />
                <Tooltip formatter={(v) => `₹${v} L`} />
                <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                  {chartRows.map((row, idx) => (
                    <Cell key={idx} fill={row.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="overflow-x-auto border border-line rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-ivory border-b border-line text-deepgreen">
                <th className="py-2.5 px-3">Bridge Driver</th>
                <th className="py-2.5 px-3 text-right">Impact (₹)</th>
                <th className="py-2.5 px-3">Variance Formula Methodology</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {walk.drivers.map((d) => (
                <tr key={d.key}>
                  <td className="py-2 px-3 font-semibold text-deepgreen">{d.label}</td>
                  <td
                    className={`py-2 px-3 text-right font-bold ${
                      d.amount >= 0 ? "text-pos" : "text-neg"
                    }`}
                  >
                    {d.amount >= 0 ? "+" : ""}
                    {fmtInr(d.amount)}
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px] text-muted">
                    {d.formula}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}