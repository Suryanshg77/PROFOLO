import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultWorkspace } from "../lib/data";
import {
  computeCampaignEfficiency,
  computeMarginWalk,
  computePortfolioSummary,
  computeProductPeriod,
  runPricingSimulation,
  validateImportRows
} from "../lib/engine";

test("product profitability calculates exact revenue, discount, GP, and contribution", () => {
  const ws = createDefaultWorkspace();
  const nl01 = computeProductPeriod(ws.products[0], "2026-01");
  assert.equal(nl01.grossRevenue, 8190000);
  assert.equal(nl01.discountAmount, 491400);
  assert.equal(nl01.netRevenue, 7698600);
  assert.equal(nl01.totalCogs, 2886000);
  assert.equal(nl01.grossProfit, 4812600);
  assert.equal(nl01.contributionProfit, 3748100);
});

test("portfolio captures revenue growth alongside declining contribution profit", () => {
  const ws = createDefaultWorkspace();
  const dec = computePortfolioSummary(ws.products, "2025-12");
  const jan = computePortfolioSummary(ws.products, "2026-01");
  assert.ok(jan.netRevenue > dec.netRevenue);
  assert.ok(jan.contributionProfit < dec.contributionProfit);
});

test("margin walk reconciles exactly from prior to current contribution profit", () => {
  const ws = createDefaultWorkspace();
  const walk = computeMarginWalk(ws.products, "2025-12", "2026-01");
  assert.equal(walk.reconciliationDiff, 0);
  assert.equal(walk.drivers.length, 8);
});

test("pricing simulator applies elasticity formula accurately", () => {
  const ws = createDefaultWorkspace();
  const base = computeProductPeriod(ws.products[0], "2026-01");
  const sim = runPricingSimulation(base, {
    proposedListPrice: 4620,
    proposedDiscountPct: base.discountPct,
    elasticity: -1.0,
    elasticitySource: "Assumed",
    manualDemandOverridePct: null,
    proposedUnitCost: base.raw.unitCost,
    proposedMarketing: base.raw.marketingAllocation
  });
  assert.equal(sim.priceChangePct, 10);
  assert.equal(sim.demandChangePct, -10);
  assert.equal(sim.expectedUnits, Math.round(base.raw.unitsSold * 0.9));
});

test("marketing efficiency computes CAC, ROAS, and post-marketing contribution", () => {
  const ws = createDefaultWorkspace();
  const rows = computeCampaignEfficiency(ws.campaigns, ws.products, "2026-01");
  const espresso = rows.find((r) => r.id === "CMP-07")!;
  assert.ok(espresso.roas > 3);
  assert.ok(espresso.contribAfterMkt < 0);
  assert.equal(espresso.highRoasLowProfitFlag, true);
});

test("handles zero units, negative margins, and CSV import validation safely", () => {
  const ws = createDefaultWorkspace();
  const zeroProd = structuredClone(ws.products[0]);
  zeroProd.periods["2026-01"].unitsSold = 0;
  const zeroRes = computeProductPeriod(zeroProd, "2026-01");
  assert.equal(zeroRes.grossMarginPct, 0);
  assert.equal(zeroRes.contributionMarginPct, 0);

  const check = validateImportRows([
    { product_id: "NL-01", period: "2026-01", units_sold: "100", list_price: "1000", unit_cost: "400" },
    { product_id: "NL-01", period: "2026-01", units_sold: "100", list_price: "1000", unit_cost: "400" },
    { product_id: "", period: "bad-date", units_sold: "-5", list_price: "0", unit_cost: "-1" }
  ]);
  assert.equal(check.validRows.length, 1);
  assert.equal(check.errors.length, 2);
});