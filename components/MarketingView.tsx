"use client";

import { useState } from "react";
import { ProfoloWorkspace } from "@/lib/types";
import { computeCampaignEfficiency, fmtInr, round, safeDiv } from "@/lib/engine";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from "recharts";
import { AlertTriangle } from "lucide-react";

interface MarketingViewProps {
  workspace: ProfoloWorkspace;
}

export default function MarketingView({ workspace }: MarketingViewProps) {
  const [shiftPct, setShiftPct] = useState<number>(25);
  const scen = workspace.scenarios[workspace.activeScenario];
  const rows = computeCampaignEfficiency(
    workspace.campaigns,
    workspace.products,
    workspace.activePeriod,
    scen
  );

  const totalSpend = rows.reduce((s, r) => s + r.effectiveSpend, 0);
  const totalRev = rows.reduce((s, r) => s + r.attributedRevenue, 0);
  const totalNewCust = rows.reduce((s, r) => s + r.newCustomers, 0);
  const totalContribAfter = rows.reduce((s, r) => s + r.contribAfterMkt, 0);

  const channels = Array.from(new Set(rows.map((r) => r.channel))).map((ch) => {
    const sub = rows.filter((r) => r.channel === ch);
    return {
      channel: ch,
      spendL: round(sub.reduce((s, r) => s + r.effectiveSpend, 0) / 100_000, 1),
      contribAfterL: round(
        sub.reduce((s, r) => s + r.contribAfterMkt, 0) / 100_000,
        1
      )
    };
  });

  const negativeSpend = rows
    .filter((r) => r.contribAfterMkt < 0)
    .reduce((s, r) => s + r.effectiveSpend, 0);
  const shiftedAmount = round(negativeSpend * (shiftPct / 100), 0);
  const estReallocationGain = round(shiftedAmount * 0.65, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="border-b border-line pb-4">
          <h1 className="text-xl font-bold text-deepgreen">
            Marketing Efficiency & Post-Marketing Contribution
          </h1>
          <p className="text-xs text-muted mt-1">
            Distinguishes top-line ROAS from true Contribution After Marketing so profitable channels are never confused with revenue-only spend.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="bg-ivory border border-line rounded-lg p-4">
            <div className="text-muted">Total Marketing Spend</div>
            <div className="text-xl font-bold text-deepgreen mt-1">{fmtInr(totalSpend)}</div>
          </div>
          <div className="bg-ivory border border-line rounded-lg p-4">
            <div className="text-muted">Blended ROAS</div>
            <div className="text-xl font-bold text-forest mt-1">
              {round(safeDiv(totalRev, totalSpend), 2)}x
            </div>
          </div>
          <div className="bg-ivory border border-line rounded-lg p-4">
            <div className="text-muted">Blended CAC</div>
            <div className="text-xl font-bold text-deepgreen mt-1">
              ₹{round(safeDiv(totalSpend, totalNewCust), 0).toLocaleString("en-IN")}
            </div>
          </div>
          <div className="bg-ivory border border-line rounded-lg p-4">
            <div className="text-muted">Contribution After Marketing</div>
            <div
              className={`text-xl font-bold mt-1 ${
                totalContribAfter >= 0 ? "text-pos" : "text-neg"
              }`}
            >
              {fmtInr(totalContribAfter)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7 border border-line rounded-lg p-4">
            <div className="text-xs font-bold text-deepgreen mb-2">
              Spend vs. Contribution After Marketing by Channel (₹ Lakhs)
            </div>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channels}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D2" />
                  <XAxis dataKey="channel" fontSize={10} />
                  <YAxis fontSize={11} />
                  <Tooltip formatter={(v) => `₹${v} L`} />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar dataKey="spendL" name="Spend (₹ L)" fill="#174F3D" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="contribAfterL" name="Contrib After Mkt (₹ L)" fill="#D6AD57" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 bg-ivory border border-line rounded-lg p-4 space-y-3 text-xs">
            <div className="font-bold text-deepgreen">
              Budget Reallocation Simulator (Modelled Estimate)
            </div>
            <p className="text-muted">
              Shift a share of spend from negative-contribution campaigns ({fmtInr(negativeSpend)}) into high-margin Search & Retention campaigns:
            </p>
            <div>
              <div className="flex justify-between font-semibold text-deepgreen mb-1">
                <span>Reallocate Negative-CM Spend</span>
                <span>{shiftPct}% ({fmtInr(shiftedAmount)})</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={5}
                value={shiftPct}
                onChange={(e) => setShiftPct(Number(e.target.value))}
                className="w-full accent-[#174F3D]"
              />
            </div>
            <div className="bg-white border border-line rounded p-3">
              <div className="text-muted">Estimated Monthly Contribution Lift</div>
              <div className="text-lg font-bold text-pos mt-0.5">
                +{fmtInr(estReallocationGain)}
              </div>
              <div className="text-[11px] text-muted mt-1">
                Assumes stable marginal CAC on receiving campaigns.
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto border border-line rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-ivory border-b border-line text-deepgreen">
                <th className="py-2.5 px-3">Campaign</th>
                <th className="py-2.5 px-3">Channel</th>
                <th className="py-2.5 px-3 text-right">Spend</th>
                <th className="py-2.5 px-3 text-right">Attrib Rev</th>
                <th className="py-2.5 px-3 text-right">ROAS</th>
                <th className="py-2.5 px-3 text-right">CAC</th>
                <th className="py-2.5 px-3 text-right">Contrib After Mkt</th>
                <th className="py-2.5 px-3">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="py-2 px-3 font-semibold text-deepgreen">{r.campaign}</td>
                  <td className="py-2 px-3 text-muted">{r.channel}</td>
                  <td className="py-2 px-3 text-right">{fmtInr(r.effectiveSpend)}</td>
                  <td className="py-2 px-3 text-right">{fmtInr(r.attributedRevenue)}</td>
                  <td className="py-2 px-3 text-right font-semibold">{r.roas}x</td>
                  <td className="py-2 px-3 text-right">₹{r.cac.toLocaleString("en-IN")}</td>
                  <td
                    className={`py-2 px-3 text-right font-bold ${
                      r.contribAfterMkt >= 0 ? "text-pos" : "text-neg"
                    }`}
                  >
                    {fmtInr(r.contribAfterMkt)}
                  </td>
                  <td className="py-2 px-3">
                    {r.highRoasLowProfitFlag ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-champagne/50 text-deepgreen border border-gold">
                        <AlertTriangle className="w-3 h-3 text-warn" /> High ROAS, Negative Profit
                      </span>
                    ) : r.contribAfterMkt < 0 ? (
                      <span className="text-[10px] font-semibold text-neg">Unprofitable</span>
                    ) : (
                      <span className="text-[10px] font-semibold text-pos">Profitable</span>
                    )}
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