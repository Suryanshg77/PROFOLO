"use client";

import { useEffect, useState } from "react";
import { NavPageId, PeriodId, ProfoloWorkspace, ScenarioKey } from "@/lib/types";
import { createDefaultWorkspace } from "@/lib/data";
import { loadWorkspace, saveWorkspace } from "@/lib/storage";
import Shell from "@/components/Shell";
import OverviewView from "@/components/OverviewView";
import ProductsView from "@/components/ProductsView";
import RevenueMarginView from "@/components/RevenueMarginView";
import MarginWalkView from "@/components/MarginWalkView";
import PricingSimulatorView from "@/components/PricingSimulatorView";
import DiscountIntelView from "@/components/DiscountIntelView";
import MarketingView from "@/components/MarketingView";
import ScenarioView from "@/components/ScenarioView";
import RecommendationsView from "@/components/RecommendationsView";
import ReportsView from "@/components/ReportsView";
import DataManagementView from "@/components/DataManagementView";
import SettingsView from "@/components/SettingsView";

export default function ProfoloApp() {
  const [activeNav, setActiveNav] = useState<NavPageId>("overview");
  const [workspace, setWorkspace] = useState<ProfoloWorkspace>(createDefaultWorkspace());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setWorkspace(loadWorkspace());
    setHydrated(true);
  }, []);

  const persist = (next: ProfoloWorkspace) => {
    setWorkspace(next);
    saveWorkspace(next);
  };

  const handleChangePeriod = (p: PeriodId) => {
    const compare: PeriodId = p === "2026-01" ? "2025-12" : "2025-11";
    persist({ ...workspace, activePeriod: p, comparePeriod: compare });
  };

  const handleChangeScenario = (s: ScenarioKey) => {
    persist({ ...workspace, activeScenario: s });
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center text-xs text-muted">
        Loading PROFOLO workspace...
      </div>
    );
  }

  return (
    <Shell
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      workspace={workspace}
      onChangePeriod={handleChangePeriod}
      onChangeScenario={handleChangeScenario}
    >
      {activeNav === "overview" && (
        <OverviewView workspace={workspace} onNavigate={setActiveNav} />
      )}
      {activeNav === "products" && (
        <ProductsView workspace={workspace} onUpdateWorkspace={persist} />
      )}
      {activeNav === "revenue" && <RevenueMarginView workspace={workspace} />}
      {activeNav === "margin-walk" && (
        <MarginWalkView
          workspace={workspace}
          onUpdatePeriods={(prev, curr) =>
            persist({ ...workspace, comparePeriod: prev, activePeriod: curr })
          }
        />
      )}
      {activeNav === "pricing" && <PricingSimulatorView workspace={workspace} />}
      {activeNav === "discounts" && <DiscountIntelView workspace={workspace} />}
      {activeNav === "marketing" && <MarketingView workspace={workspace} />}
      {activeNav === "scenarios" && (
        <ScenarioView
          workspace={workspace}
          onSelectScenario={handleChangeScenario}
          onUpdateWorkspace={persist}
        />
      )}
      {activeNav === "recommendations" && (
        <RecommendationsView workspace={workspace} onUpdateWorkspace={persist} />
      )}
      {activeNav === "reports" && <ReportsView workspace={workspace} />}
      {activeNav === "data" && (
        <DataManagementView workspace={workspace} onUpdateWorkspace={persist} />
      )}
      {activeNav === "settings" && (
        <SettingsView
          workspace={workspace}
          onUpdateWorkspace={persist}
          onResetWorkspace={() => persist(createDefaultWorkspace())}
        />
      )}
    </Shell>
  );
}