"use client";

import { useEffect, useState } from "react";
import { ProfoloWorkspace } from "@/lib/types";
import { RotateCcw, Save } from "lucide-react";

interface SettingsViewProps {
  workspace: ProfoloWorkspace;
  onUpdateWorkspace: (next: ProfoloWorkspace) => void;
  onResetWorkspace: () => void;
}

export default function SettingsView({
  workspace,
  onUpdateWorkspace,
  onResetWorkspace
}: SettingsViewProps) {
  const [brandName, setBrandName] = useState(workspace.settings.brandName);
  const [creatorAttribution, setCreatorAttribution] = useState(
    workspace.settings.creatorAttribution
  );
  const [companyName, setCompanyName] = useState(workspace.settings.companyName);
  const [storageStatus, setStorageStatus] = useState("Checking...");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/workspace")
      .then((r) => r.json())
      .then((d) =>
        setStorageStatus(
          d.storageMode === "supabase_postgres"
            ? "PostgreSQL / Supabase Connected"
            : "Browser Local Persistence Active (Add Supabase keys in .env for cloud DB)"
        )
      )
      .catch(() => setStorageStatus("Browser Local Persistence Active"));
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateWorkspace({
      ...workspace,
      settings: {
        ...workspace.settings,
        brandName: brandName.trim() || "PROFOLO",
        creatorAttribution: creatorAttribution.trim(),
        companyName: companyName.trim() || "NOVA LIVING"
      },
      updatedAt: new Date().toISOString()
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="bg-white border border-line rounded-lg p-6 space-y-5 text-xs"
      >
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-deepgreen">Application Settings</h1>
            <p className="text-muted mt-1">
              Customize brand header, creator attribution, and workspace persistence.
            </p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-deepgreen hover:bg-forest text-champagne font-semibold px-4 py-2 rounded-md"
          >
            <Save className="w-3.5 h-3.5" />
            Save Settings
          </button>
        </div>

        {saved && (
          <div className="bg-champagne/40 text-deepgreen font-semibold px-3.5 py-2 rounded border border-gold">
            Settings updated and saved.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="font-semibold text-deepgreen block mb-1">
              Product Brand Name
            </label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full bg-ivory border border-line rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-deepgreen block mb-1">
              Creator Attribution (Sidebar Header)
            </label>
            <input
              type="text"
              value={creatorAttribution}
              onChange={(e) => setCreatorAttribution(e.target.value)}
              className="w-full bg-ivory border border-line rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-deepgreen block mb-1">
              Active Company Name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full bg-ivory border border-line rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="bg-ivory border border-line rounded-lg p-4 space-y-1.5">
          <div className="font-bold text-deepgreen">Persistence & Database Status</div>
          <p className="text-darktext">{storageStatus}</p>
          <p className="text-muted">
            Relational PostgreSQL schema: <code>supabase/migrations/001_profolo_schema.sql</code>.
          </p>
        </div>

        <div className="pt-2 border-t border-line flex items-center justify-between">
          <span className="text-muted">
            Reset all 10 NOVA LIVING SKUs, scenarios, and recommendation statuses to defaults.
          </span>
          <button
            type="button"
            onClick={onResetWorkspace}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-rose-50 border border-line text-neg font-semibold px-3.5 py-2 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Synthetic Demo Data
          </button>
        </div>
      </form>
    </div>
  );
}