import {
  MarketingCampaign,
  PeriodId,
  ProductPeriodMetric,
  ProductRecord,
  ProfoloWorkspace,
  RecommendationItem,
  ScenarioAssumptions
} from "./types";

export function round(val: number, decimals = 2): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

export function safeDiv(num: number, den: number): number {
  if (!den || !Number.isFinite(den)) return 0;
  return num / den;
}

export function fmtInr(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? "-" : "";
  if (abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toFixed(2)} Cr`;
  if (abs >= 100_000) return `${sign}₹${(abs / 100_000).toFixed(2)} L`;
  return `${sign}₹${Math.round(abs).toLocaleString("en-IN")}`;
}

export interface ComputedProductMetrics {
  product: ProductRecord;
  raw: ProductPeriodMetric;
  sellingPrice: number;
  grossRevenue: number;
  discountAmount: number;
  discountPct: number;
  netRevenue: number;
  totalCogs: number;
  grossProfit: number;
  grossMarginPct: number;
  totalFulfilment: number;
  totalPayment: number;
  marketingAllocation: number;
  contributionBeforeMarketing: number;
  contributionProfit: number;
  contributionMarginPct: number;
  aov: number;
}

export function applyScenarioToMetric(
  base: ProductPeriodMetric,
  scenario: ScenarioAssumptions
): ProductPeriodMetric {
  const nextListPrice = Math.max(
    1,
    round(base.listPrice * (1 + scenario.priceDeltaPct / 100), 2)
  );
  const baseDiscPct = safeDiv(base.discountPerUnit, base.listPrice) * 100;
  const nextDiscPct = Math.min(85, Math.max(0, baseDiscPct + scenario.discountDeltaPp));
  const nextDiscount = round(nextListPrice * (nextDiscPct / 100), 2);
  const nextUnits = Math.max(
    0,
    Math.round(base.unitsSold * (1 + scenario.unitsDeltaPct / 100))
  );
  const unitToOrderRatio = base.unitsSold > 0 ? base.orders / base.unitsSold : 1;

  return {
    ...base,
    unitsSold: nextUnits,
    orders: Math.max(0, Math.round(nextUnits * unitToOrderRatio)),
    listPrice: nextListPrice,
    discountPerUnit: nextDiscount,
    unitCost: Math.max(0, round(base.unitCost * (1 + scenario.unitCostDeltaPct / 100), 2)),
    fulfilmentPerUnit: Math.max(
      0,
      round(base.fulfilmentPerUnit * (1 + scenario.fulfilmentDeltaPct / 100), 2)
    ),
    marketingAllocation: Math.max(
      0,
      round(base.marketingAllocation * (1 + scenario.marketingDeltaPct / 100), 0)
    )
  };
}

export function computeProductPeriod(
  product: ProductRecord,
  periodId: PeriodId,
  scenario?: ScenarioAssumptions
): ComputedProductMetrics {
  const baseRaw = product.periods[periodId];
  const raw = scenario ? applyScenarioToMetric(baseRaw, scenario) : baseRaw;

  const listPrice = Math.max(0, raw.listPrice);
  const units = Math.max(0, raw.unitsSold);
  const discountUnit = Math.min(listPrice, Math.max(0, raw.discountPerUnit));
  const sellingPrice = round(listPrice - discountUnit, 2);

  const grossRevenue = round(listPrice * units, 2);
  const discountAmount = round(discountUnit * units, 2);
  const netRevenue = round(grossRevenue - discountAmount, 2);
  const discountPct = round(safeDiv(discountAmount, grossRevenue) * 100, 1);

  const totalCogs = round(Math.max(0, raw.unitCost) * units, 2);
  const grossProfit = round(netRevenue - totalCogs, 2);
  const grossMarginPct = round(safeDiv(grossProfit, netRevenue) * 100, 1);

  const totalFulfilment = round(Math.max(0, raw.fulfilmentPerUnit) * units, 2);
  const totalPayment = round(Math.max(0, raw.paymentPerUnit) * units, 2);
  const marketingAllocation = Math.max(0, raw.marketingAllocation);

  const contributionBeforeMarketing = round(
    grossProfit - totalFulfilment - totalPayment,
    2
  );
  const contributionProfit = round(
    contributionBeforeMarketing - marketingAllocation,
    2
  );
  const contributionMarginPct = round(
    safeDiv(contributionProfit, netRevenue) * 100,
    1
  );
  const aov = round(safeDiv(netRevenue, Math.max(1, raw.orders)), 0);

  return {
    product,
    raw,
    sellingPrice,
    grossRevenue,
    discountAmount,
    discountPct,
    netRevenue,
    totalCogs,
    grossProfit,
    grossMarginPct,
    totalFulfilment,
    totalPayment,
    marketingAllocation,
    contributionBeforeMarketing,
    contributionProfit,
    contributionMarginPct,
    aov
  };
}

export function computePortfolioSummary(
  products: ProductRecord[],
  periodId: PeriodId,
  scenario?: ScenarioAssumptions
) {
  const items = products.map((p) => computeProductPeriod(p, periodId, scenario));
  const grossRevenue = round(items.reduce((s, i) => s + i.grossRevenue, 0), 2);
  const discountAmount = round(items.reduce((s, i) => s + i.discountAmount, 0), 2);
  const netRevenue = round(items.reduce((s, i) => s + i.netRevenue, 0), 2);
  const totalCogs = round(items.reduce((s, i) => s + i.totalCogs, 0), 2);
  const grossProfit = round(netRevenue - totalCogs, 2);
  const totalFulfilment = round(items.reduce((s, i) => s + i.totalFulfilment, 0), 2);
  const totalPayment = round(items.reduce((s, i) => s + i.totalPayment, 0), 2);
  const marketingSpend = round(items.reduce((s, i) => s + i.marketingAllocation, 0), 2);
  const contributionBeforeMarketing = round(
    grossProfit - totalFulfilment - totalPayment,
    2
  );
  const contributionProfit = round(contributionBeforeMarketing - marketingSpend, 2);
  const orders = items.reduce((s, i) => s + i.raw.orders, 0);
  const unitsSold = items.reduce((s, i) => s + i.raw.unitsSold, 0);

  return {
    items,
    grossRevenue,
    discountAmount,
    discountPct: round(safeDiv(discountAmount, grossRevenue) * 100, 1),
    netRevenue,
    totalCogs,
    grossProfit,
    grossMarginPct: round(safeDiv(grossProfit, netRevenue) * 100, 1),
    totalFulfilment,
    totalPayment,
    marketingSpend,
    contributionBeforeMarketing,
    contributionProfit,
    contributionMarginPct: round(safeDiv(contributionProfit, netRevenue) * 100, 1),
    orders,
    unitsSold,
    aov: round(safeDiv(netRevenue, orders), 0)
  };
}

export interface MarginWalkDriver {
  key: string;
  label: string;
  amount: number;
  formula: string;
}

export function computeMarginWalk(
  products: ProductRecord[],
  prevPeriod: PeriodId,
  currPeriod: PeriodId,
  scenario?: ScenarioAssumptions,
  productIdFilter?: string
) {
  const subset = productIdFilter
    ? products.filter((p) => p.id === productIdFilter)
    : products;

  const p0 = subset.map((p) => computeProductPeriod(p, prevPeriod, scenario));
  const p1 = subset.map((p) => computeProductPeriod(p, currPeriod, scenario));

  const prevContribution = round(
    p0.reduce((s, x) => s + x.contributionProfit, 0),
    2
  );
  const currContribution = round(
    p1.reduce((s, x) => s + x.contributionProfit, 0),
    2
  );

  const qTot0 = p0.reduce((s, x) => s + x.raw.unitsSold, 0);
  const qTot1 = p1.reduce((s, x) => s + x.raw.unitsSold, 0);

  const u0 = p0.map(
    (x) =>
      x.raw.listPrice -
      x.raw.discountPerUnit -
      x.raw.unitCost -
      x.raw.fulfilmentPerUnit -
      x.raw.paymentPerUnit
  );

  const uBar0 =
    qTot0 > 0
      ? p0.reduce((s, x, idx) => s + x.raw.unitsSold * u0[idx], 0) / qTot0
      : 0;

  const volumeImpact = round((qTot1 - qTot0) * uBar0, 2);
  const mixImpact = round(
    p1.reduce((s, x1, idx) => {
      const share0 = qTot0 > 0 ? p0[idx].raw.unitsSold / qTot0 : 0;
      return s + (x1.raw.unitsSold - qTot1 * share0) * u0[idx];
    }, 0),
    2
  );
  const priceImpact = round(
    p1.reduce(
      (s, x1, idx) => s + x1.raw.unitsSold * (x1.raw.listPrice - p0[idx].raw.listPrice),
      0
    ),
    2
  );
  const discountImpact = round(
    p1.reduce(
      (s, x1, idx) =>
        s - x1.raw.unitsSold * (x1.raw.discountPerUnit - p0[idx].raw.discountPerUnit),
      0
    ),
    2
  );
  const cogsImpact = round(
    p1.reduce(
      (s, x1, idx) => s - x1.raw.unitsSold * (x1.raw.unitCost - p0[idx].raw.unitCost),
      0
    ),
    2
  );
  const fulfilmentImpact = round(
    p1.reduce(
      (s, x1, idx) =>
        s -
        x1.raw.unitsSold *
          (x1.raw.fulfilmentPerUnit - p0[idx].raw.fulfilmentPerUnit),
      0
    ),
    2
  );
  const paymentImpact = round(
    p1.reduce(
      (s, x1, idx) =>
        s -
        x1.raw.unitsSold * (x1.raw.paymentPerUnit - p0[idx].raw.paymentPerUnit),
      0
    ),
    2
  );
  const marketingImpact = round(
    p1.reduce(
      (s, x1, idx) =>
        s - (x1.raw.marketingAllocation - p0[idx].raw.marketingAllocation),
      0
    ),
    2
  );

  const drivers: MarginWalkDriver[] = [
    {
      key: "volume",
      label: "Volume",
      amount: volumeImpact,
      formula: "(Total Units_t − Total Units_t-1) × Avg Pre-Mkt Unit Contrib_t-1"
    },
    {
      key: "mix",
      label: "Product Mix",
      amount: mixImpact,
      formula: "Σ [(Units_i,t − Total Units_t × Share_i,t-1) × Unit Contrib_i,t-1]"
    },
    {
      key: "price",
      label: "List Price",
      amount: priceImpact,
      formula: "Σ [Units_i,t × (List Price_i,t − List Price_i,t-1)]"
    },
    {
      key: "discount",
      label: "Discounts",
      amount: discountImpact,
      formula: "−Σ [Units_i,t × (Discount/Unit_i,t − Discount/Unit_i,t-1)]"
    },
    {
      key: "cogs",
      label: "Unit COGS",
      amount: cogsImpact,
      formula: "−Σ [Units_i,t × (Unit Cost_i,t − Unit Cost_i,t-1)]"
    },
    {
      key: "fulfilment",
      label: "Fulfilment",
      amount: fulfilmentImpact,
      formula: "−Σ [Units_i,t × (Fulfilment/Unit_i,t − Fulfilment/Unit_i,t-1)]"
    },
    {
      key: "payment",
      label: "Payment Fees",
      amount: paymentImpact,
      formula: "−Σ [Units_i,t × (Payment/Unit_i,t − Payment/Unit_i,t-1)]"
    },
    {
      key: "marketing",
      label: "Marketing",
      amount: marketingImpact,
      formula: "−Σ (Marketing Spend_i,t − Marketing Spend_i,t-1)"
    }
  ];

  const reconciledCurrent = round(
    prevContribution + drivers.reduce((s, d) => s + d.amount, 0),
    2
  );

  return {
    prevContribution,
    currContribution,
    netVariance: round(currContribution - prevContribution, 2),
    reconciledCurrent,
    reconciliationDiff: round(reconciledCurrent - currContribution, 2),
    drivers
  };
}

export interface PricingSimInput {
  proposedListPrice: number;
  proposedDiscountPct: number;
  elasticity: number;
  elasticitySource: "Assumed" | "Empirical";
  manualDemandOverridePct: number | null;
  proposedUnitCost: number;
  proposedMarketing: number;
}

export function runPricingSimulation(
  baseline: ComputedProductMetrics,
  sim: PricingSimInput
) {
  const newListPrice = Math.max(1, sim.proposedListPrice);
  const discPct = Math.min(85, Math.max(0, sim.proposedDiscountPct));
  const newSellingPrice = round(newListPrice * (1 - discPct / 100), 2);
  const oldSellingPrice = Math.max(1, baseline.sellingPrice);
  const priceChangePct = round(
    ((newSellingPrice - oldSellingPrice) / oldSellingPrice) * 100,
    2
  );

  const demandChangePct =
    sim.manualDemandOverridePct !== null
      ? sim.manualDemandOverridePct
      : round(sim.elasticity * priceChangePct, 2);

  const expectedUnits = Math.max(
    0,
    Math.round(baseline.raw.unitsSold * (1 + demandChangePct / 100))
  );
  const netRevenue = round(expectedUnits * newSellingPrice, 2);
  const cogs = round(expectedUnits * Math.max(0, sim.proposedUnitCost), 2);
  const grossProfit = round(netRevenue - cogs, 2);
  const grossMarginPct = round(safeDiv(grossProfit, netRevenue) * 100, 1);

  const variableCosts = round(
    expectedUnits *
      (baseline.raw.fulfilmentPerUnit + baseline.raw.paymentPerUnit),
    2
  );
  const marketing = Math.max(0, sim.proposedMarketing);
  const contributionProfit = round(grossProfit - variableCosts - marketing, 2);
  const contributionMarginPct = round(
    safeDiv(contributionProfit, netRevenue) * 100,
    1
  );

  return {
    newSellingPrice,
    priceChangePct,
    demandChangePct,
    expectedUnits,
    netRevenue,
    cogs,
    grossProfit,
    grossMarginPct,
    variableCosts,
    marketing,
    contributionProfit,
    contributionMarginPct,
    profitDifference: round(contributionProfit - baseline.contributionProfit, 2),
    revenueDifference: round(netRevenue - baseline.netRevenue, 2)
  };
}

export function computeCampaignEfficiency(
  campaigns: MarketingCampaign[],
  products: ProductRecord[],
  periodId: PeriodId,
  scenario?: ScenarioAssumptions
) {
  const prodMap = new Map(
    products.map((p) => [p.id, computeProductPeriod(p, periodId, scenario)])
  );

  return campaigns.map((cmp) => {
    const prod = prodMap.get(cmp.productId);
    const spend = scenario
      ? Math.max(0, round(cmp.spend * (1 + scenario.marketingDeltaPct / 100), 0))
      : cmp.spend;
    const cac = round(safeDiv(spend, cmp.newCustomers), 0);
    const roas = round(safeDiv(cmp.attributedRevenue, spend), 2);
    const preMktMarginRatio = prod
      ? safeDiv(prod.contributionBeforeMarketing, prod.netRevenue)
      : 0.4;
    const contribBeforeMkt = round(cmp.attributedRevenue * preMktMarginRatio, 2);
    const contribAfterMkt = round(contribBeforeMkt - spend, 2);

    return {
      ...cmp,
      effectiveSpend: spend,
      productName: prod?.product.name || cmp.productId,
      cac,
      roas,
      contribBeforeMkt,
      contribAfterMkt,
      highRoasLowProfitFlag: roas >= 2.5 && contribAfterMkt <= 0
    };
  });
}

export function generateRecommendations(
  workspace: ProfoloWorkspace
): RecommendationItem[] {
  const scen = workspace.scenarios[workspace.activeScenario];
  const curr = computePortfolioSummary(
    workspace.products,
    workspace.activePeriod,
    scen
  );
  const prev = computePortfolioSummary(
    workspace.products,
    workspace.comparePeriod,
    scen
  );
  const recs: RecommendationItem[] = [];

  curr.items.forEach((item) => {
    const prevItem = prev.items.find((p) => p.product.id === item.product.id);

    if (item.contributionProfit < 0) {
      const estSaving = round(
        item.discountAmount * 0.35 + item.marketingAllocation * 0.25,
        0
      );
      recs.push({
        id: `rec-neg-${item.product.id}`,
        type: "Reconsider Unprofitable SKU",
        productId: item.product.id,
        finding: `${item.product.name} generated ${fmtInr(item.netRevenue)} net revenue but lost ${fmtInr(item.contributionProfit)} in contribution profit (${item.contributionMarginPct}% CM).`,
        supportingMetric: `CM ${item.contributionMarginPct}% · Discount ${item.discountPct}% · Mkt ${fmtInr(item.marketingAllocation)}`,
        evidenceCalculation: `GP ${fmtInr(item.grossProfit)} − Fulfilment ${fmtInr(item.totalFulfilment)} − Payment ${fmtInr(item.totalPayment)} − Mkt ${fmtInr(item.marketingAllocation)} = ${fmtInr(item.contributionProfit)}`,
        suggestedAction: `Cut discount depth by 6–8pp and pause broad prospecting spend until unit contribution turns positive.`,
        expectedImpactEstimate: `Modelled Estimate: +${fmtInr(estSaving)} monthly contribution recovery (subject to elasticity).`,
        riskLimitation: `Demand may fall 10–15% if promo-dependent buyers churn; monitor weekly conversion.`,
        confidence: "High",
        status: workspace.recommendationStatuses[`rec-neg-${item.product.id}`] || "Open"
      });
    } else if (item.discountPct >= 20 && item.contributionMarginPct < 15) {
      const estGain = round(item.discountAmount * 0.25, 0);
      recs.push({
        id: `rec-disc-${item.product.id}`,
        type: "Reduce Excessive Discounts",
        productId: item.product.id,
        finding: `${item.product.name} has ${item.discountPct}% average discount (${fmtInr(item.discountAmount)} sacrificed), compressing contribution margin to ${item.contributionMarginPct}%.`,
        supportingMetric: `Discount ${item.discountPct}% · CM ${item.contributionMarginPct}%`,
        evidenceCalculation: `Sacrificed profit ${fmtInr(item.discountAmount)} vs Contribution ${fmtInr(item.contributionProfit)}`,
        suggestedAction: `Cap marketplace promo codes at 15% and shift offers to bundle thresholds.`,
        expectedImpactEstimate: `Modelled Estimate: +${fmtInr(estGain)} monthly contribution if 75% of volume retains.`,
        riskLimitation: `Counterfactual retention depends on competitor promo activity.`,
        confidence: "Medium",
        status: workspace.recommendationStatuses[`rec-disc-${item.product.id}`] || "Open"
      });
    }

    if (prevItem && item.raw.unitCost > prevItem.raw.unitCost * 1.04) {
      const cogsDelta = round(
        (item.raw.unitCost - prevItem.raw.unitCost) * item.raw.unitsSold,
        0
      );
      recs.push({
        id: `rec-cogs-${item.product.id}`,
        type: "Investigate Rising COGS",
        productId: item.product.id,
        finding: `${item.product.name} unit COGS rose from ₹${prevItem.raw.unitCost} to ₹${item.raw.unitCost} (+${round(((item.raw.unitCost - prevItem.raw.unitCost) / prevItem.raw.unitCost) * 100, 1)}%).`,
        supportingMetric: `COGS Variance: -${fmtInr(cogsDelta)}`,
        evidenceCalculation: `${item.raw.unitsSold} units × (₹${item.raw.unitCost} − ₹${prevItem.raw.unitCost}) = ${fmtInr(cogsDelta)}`,
        suggestedAction: `Renegotiate component supplier tiers or pass through a 3% list-price adjustment.`,
        expectedImpactEstimate: `Modelled Estimate: +${fmtInr(round(cogsDelta * 0.5, 0))} monthly margin recovery.`,
        riskLimitation: `Supplier MOQ commitments may delay cost relief by 1–2 cycles.`,
        confidence: "High",
        status: workspace.recommendationStatuses[`rec-cogs-${item.product.id}`] || "Open"
      });
    }
  });

  const topStar = [...curr.items].sort(
    (a, b) => b.contributionMarginPct - a.contributionMarginPct
  )[0];
  if (topStar) {
    recs.push({
      id: `rec-star-${topStar.product.id}`,
      type: "Promote High-Contribution SKU",
      productId: topStar.product.id,
      finding: `${topStar.product.name} delivers the portfolio's highest contribution margin (${topStar.contributionMarginPct}%, ${fmtInr(topStar.contributionProfit)}) on low discounting (${topStar.discountPct}%).`,
      supportingMetric: `CM ${topStar.contributionMarginPct}% · Net Rev ${fmtInr(topStar.netRevenue)}`,
      evidenceCalculation: `Contribution ${fmtInr(topStar.contributionProfit)} ÷ Net Rev ${fmtInr(topStar.netRevenue)} = ${topStar.contributionMarginPct}%`,
      suggestedAction: `Reallocate ₹2–3 L/month from negative-contribution Meta/Marketplace ads into high-intent search for ${topStar.product.name}.`,
      expectedImpactEstimate: `Modelled Estimate: +₹4.5 L to +₹6.5 L incremental contribution at stable CAC.`,
      riskLimitation: `Incremental search traffic may face diminishing marginal ROAS.`,
      confidence: "Medium",
      status: workspace.recommendationStatuses[`rec-star-${topStar.product.id}`] || "Open"
    });
  }

  return recs;
}

export function validateImportRows(rows: Record<string, string>[]) {
  const errors: string[] = [];
  const seenKeys = new Set<string>();
  const validRows: Record<string, string>[] = [];

  rows.forEach((row, idx) => {
    const rowNum = idx + 2;
    const pid = (row.product_id || row.id || "").trim();
    const period = (row.period || row.date || "").trim();
    const units = Number(row.units_sold);
    const listPrice = Number(row.list_price);
    const unitCost = Number(row.unit_cost);

    if (!pid) {
      errors.push(`Row ${rowNum}: Missing product_id.`);
      return;
    }
    if (!period || !/^\d{4}-\d{2}/.test(period)) {
      errors.push(`Row ${rowNum}: Invalid date/period "${period}" (expected YYYY-MM).`);
      return;
    }
    if (Number.isNaN(units) || units < 0) {
      errors.push(`Row ${rowNum}: Invalid units_sold "${row.units_sold}".`);
      return;
    }
    if (Number.isNaN(listPrice) || listPrice <= 0) {
      errors.push(`Row ${rowNum}: list_price must be greater than 0.`);
      return;
    }
    if (Number.isNaN(unitCost) || unitCost < 0) {
      errors.push(`Row ${rowNum}: Invalid unit_cost.`);
      return;
    }
    const dupKey = `${pid}::${period}`;
    if (seenKeys.has(dupKey)) {
      errors.push(`Row ${rowNum}: Duplicate product_id + period (${dupKey}).`);
      return;
    }
    seenKeys.add(dupKey);
    validRows.push(row);
  });

  return { validRows, errors };
}