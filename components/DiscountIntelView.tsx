"use client";

import { useState } from "react";
import { ProfoloWorkspace } from "@/lib/types";
import { computePortfolioSummary, fmtInr, round } from "@/lib/engine";

interface DiscountIntelViewProps {
  workspace: ProfoloWorkspace;
}

export default function DiscountIntelView({ workspace }: DiscountIntelViewProps) {
  const [cutPp, setCutPp] = useState<number>(5);
  const [retentionPct, setRetentionPct] = useState<number>(85);
  const scen = workspace.scenarios[workspace.activeScenario];
  const summary = computePortfolioSummary(
    workspace.products,
    workspace.activePeriod,
    scen
  );

  const discountedRev = round(
    summary.items.reduce(
      (s, i) => s + i.netRevenue * i.raw.discountedOrderShare,
      0
    ),
    0
  );

  const counterfactualGain = round(
    summary.items.reduce((s, i) => {
      const nextDiscPct = Math.max(0, i.discountPct - cutPp);
      const nextSell = i.raw.listPrice * (1 - nextDiscPct / 100);
      const nextUnits = Math.round(i.raw.unitsSold * (retentionPct / 100));
      const nextContrib =
        nextUnits *
          (nextSell -
            i.raw.unitCost -
            i.raw.fulfilmentPerUnit -
            i.raw.paymentPerUnit) -
        i.marketingAllocation;
      return s + (nextContrib - i.contributionProfit);
    }, 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="border-b border-line pb-4">
          <h1 className="text-xl font-bold text-deepgreen">Discount Intelligence</h1>
          <p className="text-xs text-muted mt-1">
            Separates observed discount sacrifice from estimated counterfactual discount-reduction outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="bg-ivory border border-line rounded-lg p-4">
            <div className="text-muted">Portfolio Avg Discount (Observed)</div>
            <div className="text-2xl font-bold text-deepgreen mt-1">
              {summary.discountPct}%
            </div>
          </div>
          <div className="bg-ivory border border-line rounded-lg p-4">
            <div className="text-muted">Profit Sacrificed via Discounts</div>
            <div className="text-2xl font-bold text-neg mt-1">
              {fmtInr(summary.discountAmount)}
            </div>
          </div>
          <div className="bg-ivory border border-line rounded-lg p-4">
            <div className="text-muted">Discounted-Order Net Revenue</div>
            <div className="text-2xl font-bold text-deepgreen mt-1">
              {fmtInr(discountedRev)}
            </div>
          </div>
          <div className="bg-champagne/30 border border-gold rounded-lg p-4">
            <div className="text-deepgreen font-semibold">
              Counterfactual Pullback Impact (Estimated)
            </div>
            <div
              className={`text-2xl font-bold mt-1 ${
                counterfactualGain >= 0 ? "text-pos" : "text-neg"
              }`}
            >
              {counterfactualGain >= 0 ? "+" : ""}
              {fmtInr(counterfactualGain)}
            </div>
          </div>
        </div>

        <div className="bg-ivory border border-line rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <div className="flex justify-between font-semibold text-deepgreen mb-1">
              <span>Simulate Discount Reduction (percentage points)</span>
              <span>-{cutPp} pp</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={1}
              value={cutPp}
              onChange={(e) => setCutPp(Number(e.target.value))}
              className="w-full accent-[#174F3D]"
            />
          </div>
          <div>
            <div className="flex justify-between font-semibold text-deepgreen mb-1">
              <span>Assumed Order Volume Retention (%)</span>
              <span>{retentionPct}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={100}
              step={1}
              value={retentionPct}
              onChange={(e) => setRetentionPct(Number(e.target.value))}
              className="w-full accent-[#174F3D]"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-line rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-ivory border-b border-line text-deepgreen">
                <th className="py-2.5 px-3">Product</th>
                <th className="py-2.5 px-3 text-right">Discount %</th>
                <th className="py-2.5 px-3 text-right">Sacrificed Profit</th>
                <th className="py-2.5 px-3 text-right">Discounted Orders</th>
                <th className="py-2.5 px-3 text-right">Contrib Before Disc</th>
                <th className="py-2.5 px-3 text-right">Contrib After Disc</th>
                <th className="py-2.5 px-3">Diagnosis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {summary.items.map((item) => {
                const beforeDisc = round(item.contributionProfit + item.discountAmount, 0);
                const depPct = round(item.raw.discountedOrderShare * 100, 0);
                const diagnosis =
                  item.contributionProfit < 0
                    ? "Value-destroying promo"
                    : depPct >= 70
                    ? "High discount dependence"
                    : item.discountPct <= 8
                    ? "Low-discount pricing power"
                    : "Moderate promo use";
                return (
                  <tr key={item.product.id}>
                    <td className="py-2 px-3 font-semibold text-deepgreen">
                      {item.product.name}
                    </td>
                    <td className="py-2 px-3 text-right">{item.discountPct}%</td>
                    <td className="py-2 px-3 text-right text-neg font-medium">
                      {fmtInr(item.discountAmount)}
                    </td>
                    <td className="py-2 px-3 text-right">{depPct}%</td>
                    <td className="py-2 px-3 text-right">{fmtInr(beforeDisc)}</td>
                    <td
                      className={`py-2 px-3 text-right font-bold ${
                        item.contributionProfit < 0 ? "text-neg" : "text-pos"
                      }`}
                    >
                      {fmtInr(item.contributionProfit)}
                    </td>
                    <td className="py-2 px-3 text-muted">{diagnosis}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}