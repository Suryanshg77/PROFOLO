"use client";

import { useState } from "react";
import { ProfoloWorkspace } from "@/lib/types";
import {
  computeProductPeriod,
  fmtInr,
  round,
  runPricingSimulation
} from "@/lib/engine";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from "recharts";

interface PricingSimulatorViewProps {
  workspace: ProfoloWorkspace;
}

export default function PricingSimulatorView({
  workspace
}: PricingSimulatorViewProps) {
  const scen = workspace.scenarios[workspace.activeScenario];
  const [productId, setProductId] = useState<string>("NL-07");

  const product =
    workspace.products.find((p) => p.id === productId) || workspace.products[0];
  const baseline = computeProductPeriod(product, workspace.activePeriod, scen);

  const [listPrice, setListPrice] = useState<number>(baseline.raw.listPrice);
  const [discountPct, setDiscountPct] = useState<number>(baseline.discountPct);
  const [useEmpirical, setUseEmpirical] = useState<boolean>(
    product.empiricalElasticity !== null
  );
  const [elasticity, setElasticity] = useState<number>(
    product.empiricalElasticity ?? product.assumedElasticity
  );
  const [unitCost, setUnitCost] = useState<number>(baseline.raw.unitCost);
  const [marketing, setMarketing] = useState<number>(
    baseline.raw.marketingAllocation
  );

  const selectProduct = (id: string) => {
    setProductId(id);
    const p = workspace.products.find((x) => x.id === id) || workspace.products[0];
    const b = computeProductPeriod(p, workspace.activePeriod, scen);
    setListPrice(b.raw.listPrice);
    setDiscountPct(b.discountPct);
    setUseEmpirical(p.empiricalElasticity !== null);
    setElasticity(p.empiricalElasticity ?? p.assumedElasticity);
    setUnitCost(b.raw.unitCost);
    setMarketing(b.raw.marketingAllocation);
  };

  const sim = runPricingSimulation(baseline, {
    proposedListPrice: listPrice,
    proposedDiscountPct: discountPct,
    elasticity,
    elasticitySource:
      useEmpirical && product.empiricalElasticity !== null
        ? "Empirical"
        : "Assumed",
    manualDemandOverridePct: null,
    proposedUnitCost: unitCost,
    proposedMarketing: marketing
  });

  const sensitivityCurve = [-15, -10, -5, 0, 5, 10, 15, 20].map((pct) => {
    const testPrice = round(baseline.raw.listPrice * (1 + pct / 100), 0);
    const r = runPricingSimulation(baseline, {
      proposedListPrice: testPrice,
      proposedDiscountPct: discountPct,
      elasticity,
      elasticitySource: "Assumed",
      manualDemandOverridePct: null,
      proposedUnitCost: unitCost,
      proposedMarketing: marketing
    });
    return {
      label: `${pct >= 0 ? "+" : ""}${pct}%`,
      contribL: round(r.contributionProfit / 100_000, 2),
      revL: round(r.netRevenue / 100_000, 2)
    };
  });

  const applyPreset = (
    type: "price_up" | "price_down" | "cut_discount" | "cost_up"
  ) => {
    if (type === "price_up") {
      setListPrice(round(baseline.raw.listPrice * 1.08, 0));
      setDiscountPct(baseline.discountPct);
    } else if (type === "price_down") {
      setListPrice(round(baseline.raw.listPrice * 0.92, 0));
    } else if (type === "cut_discount") {
      setListPrice(baseline.raw.listPrice);
      setDiscountPct(Math.max(0, round(baseline.discountPct - 8, 1)));
    } else {
      setUnitCost(round(baseline.raw.unitCost * 1.1, 0));
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-deepgreen">
              Interactive Pricing & Elasticity Simulator
            </h1>
            <p className="text-xs text-muted mt-1">
              Evaluates contribution profit and demand elasticity trade-offs rather than revenue maximisation alone.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <select
              value={productId}
              onChange={(e) => selectProduct(e.target.value)}
              className="bg-ivory border border-line rounded px-3 py-1.5 font-semibold text-deepgreen"
            >
              {workspace.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => applyPreset("price_up")}
            className="px-3 py-1.5 rounded border border-line bg-ivory hover:bg-champagne/40 font-semibold text-deepgreen"
          >
            +8% List Price
          </button>
          <button
            type="button"
            onClick={() => applyPreset("cut_discount")}
            className="px-3 py-1.5 rounded border border-line bg-ivory hover:bg-champagne/40 font-semibold text-deepgreen"
          >
            -8pp Discount Pullback
          </button>
          <button
            type="button"
            onClick={() => applyPreset("price_down")}
            className="px-3 py-1.5 rounded border border-line bg-ivory hover:bg-champagne/40 font-semibold text-deepgreen"
          >
            -8% Price Cut
          </button>
          <button
            type="button"
            onClick={() => applyPreset("cost_up")}
            className="px-3 py-1.5 rounded border border-line bg-ivory hover:bg-champagne/40 font-semibold text-deepgreen"
          >
            +10% COGS Shock
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 bg-ivory border border-line rounded-lg p-4 space-y-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-deepgreen">
                Proposed Pricing & Cost Levers
              </span>
              <span className="px-2 py-0.5 rounded bg-champagne/50 text-deepgreen font-semibold text-[10px]">
                Elasticity: {useEmpirical && product.empiricalElasticity !== null ? "Empirically Estimated" : "Assumed"}
              </span>
            </div>

            <div>
              <div className="flex justify-between font-medium mb-1">
                <span>Proposed List Price</span>
                <span className="font-bold text-deepgreen">₹{listPrice}</span>
              </div>
              <input
                type="range"
                min={Math.round(baseline.raw.listPrice * 0.7)}
                max={Math.round(baseline.raw.listPrice * 1.35)}
                step={25}
                value={listPrice}
                onChange={(e) => setListPrice(Number(e.target.value))}
                className="w-full accent-[#174F3D]"
              />
            </div>

            <div>
              <div className="flex justify-between font-medium mb-1">
                <span>Proposed Discount (%)</span>
                <span className="font-bold text-forest">{discountPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={45}
                step={0.5}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value))}
                className="w-full accent-[#174F3D]"
              />
            </div>

            <div>
              <div className="flex justify-between font-medium mb-1">
                <span>Price Elasticity of Demand</span>
                <span className="font-bold text-deepgreen">{elasticity}</span>
              </div>
              <input
                type="range"
                min={-2.5}
                max={-0.2}
                step={0.05}
                value={elasticity}
                onChange={(e) => {
                  setUseEmpirical(false);
                  setElasticity(Number(e.target.value));
                }}
                className="w-full accent-[#174F3D]"
              />
              <div className="text-[11px] text-muted mt-0.5">
                Expected Demand Δ% = Elasticity ({elasticity}) × Effective Price Δ% ({sim.priceChangePct}%) = {sim.demandChangePct}%
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-muted block mb-1">Unit Cost (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={unitCost}
                  onChange={(e) => setUnitCost(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-muted block mb-1">Marketing Alloc (₹)</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={marketing}
                  onChange={(e) => setMarketing(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
            </div>
          </div>

          <div className="xl:col-span-7 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="border border-line rounded-lg p-3 bg-ivory/60">
                <div className="text-muted">New Selling Price</div>
                <div className="text-lg font-bold text-deepgreen mt-0.5">
                  ₹{sim.newSellingPrice}
                </div>
                <div className="text-[11px] text-muted">
                  vs ₹{baseline.sellingPrice} ({sim.priceChangePct >= 0 ? "+" : ""}{sim.priceChangePct}%)
                </div>
              </div>

              <div className="border border-line rounded-lg p-3 bg-ivory/60">
                <div className="text-muted">Expected Units</div>
                <div className="text-lg font-bold text-deepgreen mt-0.5">
                  {sim.expectedUnits.toLocaleString("en-IN")}
                </div>
                <div className="text-[11px] text-muted">
                  Demand Δ: {sim.demandChangePct >= 0 ? "+" : ""}{sim.demandChangePct}%
                </div>
              </div>

              <div className="border border-line rounded-lg p-3 bg-ivory/60">
                <div className="text-muted">Expected Revenue Δ</div>
                <div
                  className={`text-lg font-bold mt-0.5 ${
                    sim.revenueDifference >= 0 ? "text-pos" : "text-neg"
                  }`}
                >
                  {sim.revenueDifference >= 0 ? "+" : ""}
                  {fmtInr(sim.revenueDifference)}
                </div>
                <div className="text-[11px] text-muted">
                  New: {fmtInr(sim.netRevenue)}
                </div>
              </div>

              <div className="border-2 border-gold rounded-lg p-3 bg-champagne/25">
                <div className="text-deepgreen font-semibold">Contribution Profit Δ</div>
                <div
                  className={`text-lg font-bold mt-0.5 ${
                    sim.profitDifference >= 0 ? "text-pos" : "text-neg"
                  }`}
                >
                  {sim.profitDifference >= 0 ? "+" : ""}
                  {fmtInr(sim.profitDifference)}
                </div>
                <div className="text-[11px] text-muted">
                  New CM: {sim.contributionMarginPct}%
                </div>
              </div>
            </div>

            <div className="border border-line rounded-lg p-4">
              <div className="text-xs font-bold text-deepgreen mb-2">
                Price Sensitivity Curve — Contribution Profit vs. Net Revenue (₹ Lakhs)
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sensitivityCurve}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D2" />
                    <XAxis dataKey="label" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip formatter={(v) => `₹${v} L`} />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <Line type="monotone" dataKey="contribL" name="Contribution Profit (₹ L)" stroke="#D6AD57" strokeWidth={2.5} />
                    <Line type="monotone" dataKey="revL" name="Net Revenue (₹ L)" stroke="#174F3D" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}