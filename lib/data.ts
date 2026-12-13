import {
  MarketingCampaign,
  PeriodId,
  ProductRecord,
  ProfoloWorkspace,
  ScenarioAssumptions,
  ScenarioKey
} from "./types";

export const PERIOD_OPTIONS: { id: PeriodId; label: string }[] = [
  { id: "2025-11", label: "Nov 2025" },
  { id: "2025-12", label: "Dec 2025" },
  { id: "2026-01", label: "Jan 2026" }
];

export const NOVA_LIVING_PRODUCTS: ProductRecord[] = [
  {
    id: "NL-01",
    name: "Nova Smart Blender Pro",
    category: "Kitchen Appliances",
    channel: "D2C Web",
    campaign: "Kitchen Upgrade Search",
    assumedElasticity: -1.1,
    empiricalElasticity: -0.95,
    periods: {
      "2025-11": { unitsSold: 1650, orders: 1580, listPrice: 4200, discountPerUnit: 180, unitCost: 1430, fulfilmentPerUnit: 215, paymentPerUnit: 78, marketingAllocation: 390000, discountedOrderShare: 0.32 },
      "2025-12": { unitsSold: 1800, orders: 1710, listPrice: 4200, discountPerUnit: 210, unitCost: 1450, fulfilmentPerUnit: 220, paymentPerUnit: 80, marketingAllocation: 420000, discountedOrderShare: 0.38 },
      "2026-01": { unitsSold: 1950, orders: 1840, listPrice: 4200, discountPerUnit: 252, unitCost: 1480, fulfilmentPerUnit: 230, paymentPerUnit: 80, marketingAllocation: 460000, discountedOrderShare: 0.44 }
    }
  },
  {
    id: "NL-02",
    name: "Nova PureAir HEPA Purifier",
    category: "Home Air & Water",
    channel: "D2C Web",
    campaign: "Clean Air Winter Push",
    assumedElasticity: -0.9,
    empiricalElasticity: -0.82,
    periods: {
      "2025-11": { unitsSold: 1280, orders: 1240, listPrice: 6500, discountPerUnit: 390, unitCost: 2310, fulfilmentPerUnit: 300, paymentPerUnit: 118, marketingAllocation: 460000, discountedOrderShare: 0.35 },
      "2025-12": { unitsSold: 1400, orders: 1350, listPrice: 6500, discountPerUnit: 455, unitCost: 2350, fulfilmentPerUnit: 310, paymentPerUnit: 120, marketingAllocation: 510000, discountedOrderShare: 0.41 },
      "2026-01": { unitsSold: 1480, orders: 1420, listPrice: 6500, discountPerUnit: 585, unitCost: 2440, fulfilmentPerUnit: 330, paymentPerUnit: 120, marketingAllocation: 590000, discountedOrderShare: 0.52 }
    }
  },
  {
    id: "NL-03",
    name: "Nova ThermoSteel Bottle 1L",
    category: "Home Air & Water",
    channel: "App Direct",
    campaign: "Retention & Bundles",
    assumedElasticity: -1.35,
    empiricalElasticity: null,
    periods: {
      "2025-11": { unitsSold: 2950, orders: 2210, listPrice: 1600, discountPerUnit: 140, unitCost: 510, fulfilmentPerUnit: 125, paymentPerUnit: 28, marketingAllocation: 220000, discountedOrderShare: 0.30 },
      "2025-12": { unitsSold: 3200, orders: 2420, listPrice: 1600, discountPerUnit: 160, unitCost: 520, fulfilmentPerUnit: 130, paymentPerUnit: 30, marketingAllocation: 240000, discountedOrderShare: 0.36 },
      "2026-01": { unitsSold: 3450, orders: 2590, listPrice: 1600, discountPerUnit: 192, unitCost: 535, fulfilmentPerUnit: 135, paymentPerUnit: 30, marketingAllocation: 270000, discountedOrderShare: 0.45 }
    }
  },
  {
    id: "NL-04",
    name: "Nova NutriGrill Air Fryer",
    category: "Kitchen Appliances",
    channel: "Marketplace",
    campaign: "Flash Sale Blitz",
    assumedElasticity: -1.65,
    empiricalElasticity: -1.55,
    periods: {
      "2025-11": { unitsSold: 1850, orders: 1810, listPrice: 3400, discountPerUnit: 408, unitCost: 1520, fulfilmentPerUnit: 230, paymentPerUnit: 58, marketingAllocation: 620000, discountedOrderShare: 0.64 },
      "2025-12": { unitsSold: 2100, orders: 2040, listPrice: 3400, discountPerUnit: 510, unitCost: 1580, fulfilmentPerUnit: 240, paymentPerUnit: 58, marketingAllocation: 780000, discountedOrderShare: 0.74 },
      "2026-01": { unitsSold: 2450, orders: 2380, listPrice: 3400, discountPerUnit: 816, unitCost: 1680, fulfilmentPerUnit: 265, paymentPerUnit: 54, marketingAllocation: 1120000, discountedOrderShare: 0.86 }
    }
  },
  {
    id: "NL-05",
    name: "Nova SonicCare Toothbrush",
    category: "Personal Care",
    channel: "D2C Web",
    campaign: "Creator Reels Q4",
    assumedElasticity: -1.15,
    empiricalElasticity: null,
    periods: {
      "2025-11": { unitsSold: 1520, orders: 1410, listPrice: 2800, discountPerUnit: 250, unitCost: 960, fulfilmentPerUnit: 175, paymentPerUnit: 48, marketingAllocation: 290000, discountedOrderShare: 0.34 },
      "2025-12": { unitsSold: 1650, orders: 1530, listPrice: 2800, discountPerUnit: 280, unitCost: 980, fulfilmentPerUnit: 180, paymentPerUnit: 50, marketingAllocation: 310000, discountedOrderShare: 0.40 },
      "2026-01": { unitsSold: 1720, orders: 1590, listPrice: 2800, discountPerUnit: 336, unitCost: 1010, fulfilmentPerUnit: 190, paymentPerUnit: 50, marketingAllocation: 350000, discountedOrderShare: 0.48 }
    }
  },
  {
    id: "NL-06",
    name: "Nova AromaMist Diffuser",
    category: "Smart Living",
    channel: "Marketplace",
    campaign: "Meta Broad Prospecting",
    assumedElasticity: -1.8,
    empiricalElasticity: -1.72,
    periods: {
      "2025-11": { unitsSold: 2100, orders: 1950, listPrice: 2200, discountPerUnit: 330, unitCost: 980, fulfilmentPerUnit: 180, paymentPerUnit: 36, marketingAllocation: 540000, discountedOrderShare: 0.68 },
      "2025-12": { unitsSold: 2400, orders: 2210, listPrice: 2200, discountPerUnit: 440, unitCost: 1020, fulfilmentPerUnit: 190, paymentPerUnit: 36, marketingAllocation: 690000, discountedOrderShare: 0.78 },
      "2026-01": { unitsSold: 2800, orders: 2560, listPrice: 2200, discountPerUnit: 616, unitCost: 1090, fulfilmentPerUnit: 215, paymentPerUnit: 34, marketingAllocation: 980000, discountedOrderShare: 0.89 }
    }
  },
  {
    id: "NL-07",
    name: "Nova BrewMaster Espresso",
    category: "Kitchen Appliances",
    channel: "Marketplace",
    campaign: "Flash Sale Blitz",
    assumedElasticity: -1.45,
    empiricalElasticity: -1.38,
    periods: {
      "2025-11": { unitsSold: 1680, orders: 1650, listPrice: 4800, discountPerUnit: 720, unitCost: 2360, fulfilmentPerUnit: 305, paymentPerUnit: 78, marketingAllocation: 920000, discountedOrderShare: 0.72 },
      "2025-12": { unitsSold: 1900, orders: 1870, listPrice: 4800, discountPerUnit: 960, unitCost: 2450, fulfilmentPerUnit: 320, paymentPerUnit: 76, marketingAllocation: 1150000, discountedOrderShare: 0.81 },
      "2026-01": { unitsSold: 2250, orders: 2210, listPrice: 4800, discountPerUnit: 1248, unitCost: 2580, fulfilmentPerUnit: 350, paymentPerUnit: 72, marketingAllocation: 1520000, discountedOrderShare: 0.91 }
    }
  },
  {
    id: "NL-08",
    name: "Nova SmartScale Body Pro",
    category: "Personal Care",
    channel: "App Direct",
    campaign: "Retention & Bundles",
    assumedElasticity: -0.85,
    empiricalElasticity: -0.78,
    periods: {
      "2025-11": { unitsSold: 1020, orders: 990, listPrice: 5400, discountPerUnit: 240, unitCost: 1720, fulfilmentPerUnit: 255, paymentPerUnit: 100, marketingAllocation: 260000, discountedOrderShare: 0.22 },
      "2025-12": { unitsSold: 1100, orders: 1070, listPrice: 5400, discountPerUnit: 270, unitCost: 1750, fulfilmentPerUnit: 260, paymentPerUnit: 102, marketingAllocation: 280000, discountedOrderShare: 0.25 },
      "2026-01": { unitsSold: 1180, orders: 1150, listPrice: 5500, discountPerUnit: 275, unitCost: 1780, fulfilmentPerUnit: 270, paymentPerUnit: 104, marketingAllocation: 300000, discountedOrderShare: 0.26 }
    }
  },
  {
    id: "NL-09",
    name: "Nova GlowLED Desk Lamp",
    category: "Smart Living",
    channel: "Marketplace",
    campaign: "Meta Broad Prospecting",
    assumedElasticity: -1.75,
    empiricalElasticity: null,
    periods: {
      "2025-11": { unitsSold: 2350, orders: 2180, listPrice: 1900, discountPerUnit: 304, unitCost: 855, fulfilmentPerUnit: 165, paymentPerUnit: 30, marketingAllocation: 610000, discountedOrderShare: 0.71 },
      "2025-12": { unitsSold: 2600, orders: 2410, listPrice: 1900, discountPerUnit: 380, unitCost: 890, fulfilmentPerUnit: 175, paymentPerUnit: 30, marketingAllocation: 740000, discountedOrderShare: 0.80 },
      "2026-01": { unitsSold: 2950, orders: 2740, listPrice: 1900, discountPerUnit: 532, unitCost: 940, fulfilmentPerUnit: 195, paymentPerUnit: 28, marketingAllocation: 1040000, discountedOrderShare: 0.90 }
    }
  },
  {
    id: "NL-10",
    name: "Nova HydroFilter Pitcher",
    category: "Home Air & Water",
    channel: "D2C Web",
    campaign: "Clean Air Winter Push",
    assumedElasticity: -0.95,
    empiricalElasticity: -0.88,
    periods: {
      "2025-11": { unitsSold: 1240, orders: 1180, listPrice: 3100, discountPerUnit: 140, unitCost: 1020, fulfilmentPerUnit: 190, paymentPerUnit: 56, marketingAllocation: 240000, discountedOrderShare: 0.24 },
      "2025-12": { unitsSold: 1350, orders: 1290, listPrice: 3100, discountPerUnit: 155, unitCost: 1040, fulfilmentPerUnit: 195, paymentPerUnit: 58, marketingAllocation: 260000, discountedOrderShare: 0.28 },
      "2026-01": { unitsSold: 1420, orders: 1360, listPrice: 3150, discountPerUnit: 158, unitCost: 1060, fulfilmentPerUnit: 200, paymentPerUnit: 60, marketingAllocation: 280000, discountedOrderShare: 0.29 }
    }
  }
];

export const INITIAL_CAMPAIGNS: MarketingCampaign[] = [
  { id: "CMP-01", campaign: "Kitchen Upgrade Search", channel: "Google Search", productId: "NL-01", periodId: "2026-01", spend: 460000, attributedOrders: 920, attributedRevenue: 3632160, newCustomers: 640 },
  { id: "CMP-02", campaign: "Clean Air Winter Push", channel: "Google Search", productId: "NL-02", periodId: "2026-01", spend: 590000, attributedOrders: 810, attributedRevenue: 4791150, newCustomers: 590 },
  { id: "CMP-03", campaign: "Retention & Bundles", channel: "Email & Retention", productId: "NL-03", periodId: "2026-01", spend: 270000, attributedOrders: 1410, attributedRevenue: 1985280, newCustomers: 310 },
  { id: "CMP-04", campaign: "Flash Sale Blitz (Fryer)", channel: "Marketplace Ads", productId: "NL-04", periodId: "2026-01", spend: 1120000, attributedOrders: 1680, attributedRevenue: 4341120, newCustomers: 1240 },
  { id: "CMP-05", campaign: "Creator Reels Q4", channel: "Influencer", productId: "NL-05", periodId: "2026-01", spend: 350000, attributedOrders: 780, attributedRevenue: 1921920, newCustomers: 540 },
  { id: "CMP-06", campaign: "Meta Broad Prospecting (Diffuser)", channel: "Meta Ads", productId: "NL-06", periodId: "2026-01", spend: 980000, attributedOrders: 1790, attributedRevenue: 2835360, newCustomers: 1190 },
  { id: "CMP-07", campaign: "Flash Sale Blitz (Espresso)", channel: "Marketplace Ads", productId: "NL-07", periodId: "2026-01", spend: 1520000, attributedOrders: 1620, attributedRevenue: 5754240, newCustomers: 1310 },
  { id: "CMP-08", campaign: "Retention & Bundles (Scale)", channel: "Email & Retention", productId: "NL-08", periodId: "2026-01", spend: 300000, attributedOrders: 690, attributedRevenue: 3605250, newCustomers: 280 },
  { id: "CMP-09", campaign: "Meta Broad Prospecting (Lamp)", channel: "Meta Ads", productId: "NL-09", periodId: "2026-01", spend: 1040000, attributedOrders: 1910, attributedRevenue: 2612880, newCustomers: 1280 },
  { id: "CMP-10", campaign: "Clean Air Winter Push (Filter)", channel: "Google Search", productId: "NL-10", periodId: "2026-01", spend: 280000, attributedOrders: 740, attributedRevenue: 2214080, newCustomers: 490 }
];

export function createDefaultScenarios(): Record<ScenarioKey, ScenarioAssumptions> {
  return {
    conservative: {
      id: "conservative",
      name: "Conservative",
      description: "Cautious demand outlook with persistent COGS inflation and elevated promos.",
      priceDeltaPct: 0,
      unitsDeltaPct: -8,
      discountDeltaPp: 2,
      unitCostDeltaPct: 4,
      marketingDeltaPct: 5,
      fulfilmentDeltaPct: 5,
      elasticity: -1.4
    },
    base: {
      id: "base",
      name: "Base",
      description: "Current operating run-rate reflecting actual NOVA LIVING synthetic period ledger.",
      priceDeltaPct: 0,
      unitsDeltaPct: 0,
      discountDeltaPp: 0,
      unitCostDeltaPct: 0,
      marketingDeltaPct: 0,
      fulfilmentDeltaPct: 0,
      elasticity: -1.2
    },
    optimistic: {
      id: "optimistic",
      name: "Optimistic",
      description: "Disciplined discount pullback (-5pp), targeted +4% repricing, and marketing reallocation.",
      priceDeltaPct: 4,
      unitsDeltaPct: 6,
      discountDeltaPp: -5,
      unitCostDeltaPct: -2,
      marketingDeltaPct: -12,
      fulfilmentDeltaPct: -3,
      elasticity: -1.0
    }
  };
}

export function createDefaultWorkspace(): ProfoloWorkspace {
  return {
    settings: {
      brandName: "PROFOLO",
      creatorAttribution: "Created by Suryansh",
      companyName: "NOVA LIVING",
      currencySymbol: "₹"
    },
    activePeriod: "2026-01",
    comparePeriod: "2025-12",
    activeScenario: "base",
    products: NOVA_LIVING_PRODUCTS,
    campaigns: INITIAL_CAMPAIGNS,
    scenarios: createDefaultScenarios(),
    recommendationStatuses: {},
    imports: [],
    updatedAt: "2026-12-14T00:00:00.000Z"
  };
}