export type NavPageId =
  | "overview"
  | "products"
  | "revenue"
  | "margin-walk"
  | "pricing"
  | "discounts"
  | "marketing"
  | "scenarios"
  | "recommendations"
  | "reports"
  | "data"
  | "settings";

export type ScenarioKey = "conservative" | "base" | "optimistic";

export type PeriodId = "2025-11" | "2025-12" | "2026-01";

export type RecommendationStatus = "Open" | "Accepted" | "Rejected" | "Implemented";

export interface ProductPeriodMetric {
  unitsSold: number;
  orders: number;
  listPrice: number;
  discountPerUnit: number;
  unitCost: number;
  fulfilmentPerUnit: number;
  paymentPerUnit: number;
  marketingAllocation: number;
  discountedOrderShare: number;
}

export interface ProductRecord {
  id: string;
  name: string;
  category: "Kitchen Appliances" | "Home Air & Water" | "Personal Care" | "Smart Living";
  channel: "D2C Web" | "Marketplace" | "App Direct";
  campaign: string;
  assumedElasticity: number;
  empiricalElasticity: number | null;
  periods: Record<PeriodId, ProductPeriodMetric>;
}

export interface MarketingCampaign {
  id: string;
  campaign: string;
  channel: "Meta Ads" | "Google Search" | "Influencer" | "Email & Retention" | "Marketplace Ads";
  productId: string;
  periodId: PeriodId;
  spend: number;
  attributedOrders: number;
  attributedRevenue: number;
  newCustomers: number;
}

export interface ScenarioAssumptions {
  id: ScenarioKey;
  name: string;
  description: string;
  priceDeltaPct: number;
  unitsDeltaPct: number;
  discountDeltaPp: number;
  unitCostDeltaPct: number;
  marketingDeltaPct: number;
  fulfilmentDeltaPct: number;
  elasticity: number;
}

export interface RecommendationItem {
  id: string;
  type:
    | "Reprice Low-Margin Product"
    | "Reduce Excessive Discounts"
    | "Shift Marketing Spend"
    | "Investigate Rising COGS"
    | "Review Fulfilment Cost"
    | "Promote High-Contribution SKU"
    | "Reconsider Unprofitable SKU";
  productId?: string;
  finding: string;
  supportingMetric: string;
  evidenceCalculation: string;
  suggestedAction: string;
  expectedImpactEstimate: string;
  riskLimitation: string;
  confidence: "High" | "Medium" | "Low";
  status: RecommendationStatus;
}

export interface DataImportLog {
  id: string;
  fileName: string;
  datasetType: string;
  rowsImported: number;
  errorCount: number;
  importedAt: string;
}

export interface AppSettings {
  brandName: string;
  creatorAttribution: string;
  companyName: string;
  currencySymbol: string;
}

export interface ProfoloWorkspace {
  settings: AppSettings;
  activePeriod: PeriodId;
  comparePeriod: PeriodId;
  activeScenario: ScenarioKey;
  products: ProductRecord[];
  campaigns: MarketingCampaign[];
  scenarios: Record<ScenarioKey, ScenarioAssumptions>;
  recommendationStatuses: Record<string, RecommendationStatus>;
  imports: DataImportLog[];
  aiSummary?: string;
  aiSummaryMode?: string;
  updatedAt: string;
}