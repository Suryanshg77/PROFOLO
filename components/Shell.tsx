"use client";

import { useState } from "react";
import { NavPageId, PeriodId, ProfoloWorkspace, ScenarioKey } from "@/lib/types";
import { PERIOD_OPTIONS } from "@/lib/data";
import ProfoloLogo from "./Logo";
import {
  LayoutDashboard,
  Package,
  TrendingUp,
  GitCommitHorizontal,
  Sliders,
  Percent,
  Megaphone,
  Layers,
  CheckSquare,
  FileText,
  Database,
  Settings,
  Menu,
  X
} from "lucide-react";

const NAV_ITEMS: { id: NavPageId; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Executive Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: "products", label: "Product Profitability", icon: <Package className="w-4 h-4" /> },
  { id: "revenue", label: "Revenue & Margin Analysis", icon: <TrendingUp className="w-4 h-4" /> },
  { id: "margin-walk", label: "Margin Walk", icon: <GitCommitHorizontal className="w-4 h-4" /> },
  { id: "pricing", label: "Pricing Simulator", icon: <Sliders className="w-4 h-4" /> },
  { id: "discounts", label: "Discount Intelligence", icon: <Percent className="w-4 h-4" /> },
  { id: "marketing", label: "Marketing Efficiency", icon: <Megaphone className="w-4 h-4" /> },
  { id: "scenarios", label: "Scenario Analysis", icon: <Layers className="w-4 h-4" /> },
  { id: "recommendations", label: "Management Recommendations", icon: <CheckSquare className="w-4 h-4" /> },
  { id: "reports", label: "Reports", icon: <FileText className="w-4 h-4" /> },
  { id: "data", label: "Data Management", icon: <Database className="w-4 h-4" /> },
  { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> }
];

interface ShellProps {
  activeNav: NavPageId;
  onSelectNav: (id: NavPageId) => void;
  workspace: ProfoloWorkspace;
  onChangePeriod: (p: PeriodId) => void;
  onChangeScenario: (s: ScenarioKey) => void;
  children: React.ReactNode;
}

export default function Shell({
  activeNav,
  onSelectNav,
  workspace,
  onChangePeriod,
  onChangeScenario,
  children
}: ShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full bg-deepgreen text-white">
      <div>
        <div className="px-4 pt-5 pb-4 border-b border-white/10 flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <ProfoloLogo size={30} />
            <div>
              <div className="text-base font-bold tracking-wider text-champagne leading-none">
                {workspace.settings.brandName}
              </div>
              <div className="text-[10px] text-white/80 mt-1 leading-tight">
                Business Profitability & Pricing Intelligence
              </div>
              <div className="text-[10px] text-champagne/75 mt-1">
                {workspace.settings.creatorAttribution}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-champagne"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="px-2.5 py-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition ${
                  active
                    ? "bg-gold text-deepgreen font-semibold"
                    : "text-white/85 hover:bg-forest"
                }`}
              >
                <span className={active ? "text-deepgreen" : "text-champagne/80"}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3.5 border-t border-white/10 space-y-2 text-xs">
        <div className="bg-forest/80 border border-gold/25 rounded-md p-2.5 space-y-1.5">
          <div className="text-[10px] uppercase tracking-wider text-champagne/80">
            Current Scenario
          </div>
          <select
            aria-label="Active scenario"
            value={workspace.activeScenario}
            onChange={(e) => onChangeScenario(e.target.value as ScenarioKey)}
            className="w-full bg-deepgreen border border-gold/30 rounded px-2 py-1 text-xs text-white focus:outline-none"
          >
            <option value="conservative">Conservative</option>
            <option value="base">Base</option>
            <option value="optimistic">Optimistic</option>
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-ivory">
      <aside className="no-print hidden lg:block w-[245px] shrink-0 fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-deepgreen/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[245px] max-w-full h-full z-50">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 lg:pl-[245px] flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 bg-white border-b border-line px-4 lg:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded border border-line text-darktext"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-bold text-deepgreen truncate">
                {workspace.settings.companyName}
              </span>
              <span className="hidden sm:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded bg-ivory border border-line text-forest">
                Synthetic Demonstration Data
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Reporting period"
              value={workspace.activePeriod}
              onChange={(e) => onChangePeriod(e.target.value as PeriodId)}
              className="bg-ivory border border-line rounded-md px-2.5 py-1.5 text-xs font-semibold text-deepgreen focus:outline-none focus:border-gold"
            >
              {PERIOD_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  Period: {p.label}
                </option>
              ))}
            </select>
            <span className="hidden md:inline-flex px-2.5 py-1 rounded bg-champagne/40 border border-gold/40 text-xs font-semibold text-deepgreen capitalize">
              {workspace.activeScenario}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="max-w-[1480px] mx-auto">{children}</div>
        </main>

        <footer className="no-print px-6 py-3 border-t border-line bg-white/60 text-[11px] text-muted flex items-center justify-between">
          <span>{workspace.settings.brandName} — Understand Revenue. Diagnose Profit. Optimise Pricing.</span>
          <span>Synthetic Case: {workspace.settings.companyName}</span>
        </footer>
      </div>
    </div>
  );
}