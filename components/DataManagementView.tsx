"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { PeriodId, ProfoloWorkspace } from "@/lib/types";
import { validateImportRows } from "@/lib/engine";
import { Download, Upload, CheckCircle2, AlertTriangle } from "lucide-react";

interface DataManagementViewProps {
  workspace: ProfoloWorkspace;
  onUpdateWorkspace: (next: ProfoloWorkspace) => void;
}

export default function DataManagementView({
  workspace,
  onUpdateWorkspace
}: DataManagementViewProps) {
  const [datasetType, setDatasetType] = useState("Product & Sales Ledger");
  const [fileName, setFileName] = useState("");
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [importedMsg, setImportedMsg] = useState<string | null>(null);

  const downloadSampleCsv = () => {
    const csv = [
      "product_id,name,period,units_sold,list_price,discount_per_unit,unit_cost,fulfilment_per_unit,payment_per_unit,marketing_allocation",
      "NL-01,Nova Smart Blender Pro,2026-01,2050,4300,200,1460,225,80,450000",
      "NL-07,Nova BrewMaster Espresso,2026-01,2100,4900,750,2520,340,72,1100000"
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "profolo_synthetic_sample_nova_living.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrors([]);
    setPreviewRows([]);
    setImportedMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, {
        defval: ""
      });
      const res = validateImportRows(rows);
      setPreviewRows(res.validRows);
      setErrors(res.errors);
    } catch {
      setErrors(["Failed to parse file. Upload a valid CSV or Excel (.xlsx) dataset."]);
    }
  };

  const confirmImport = () => {
    if (previewRows.length === 0) return;
    const nextProducts = workspace.products.map((prod) => {
      const match = previewRows.find(
        (r) => (r.product_id || r.id || "").trim() === prod.id
      );
      if (!match) return prod;
      const pId = (match.period || workspace.activePeriod) as PeriodId;
      if (!prod.periods[pId]) return prod;
      const prevM = prod.periods[pId];
      return {
        ...prod,
        periods: {
          ...prod.periods,
          [pId]: {
            ...prevM,
            unitsSold: Number(match.units_sold) || prevM.unitsSold,
            listPrice: Number(match.list_price) || prevM.listPrice,
            discountPerUnit:
              match.discount_per_unit !== ""
                ? Number(match.discount_per_unit)
                : prevM.discountPerUnit,
            unitCost: Number(match.unit_cost) || prevM.unitCost,
            fulfilmentPerUnit:
              match.fulfilment_per_unit !== ""
                ? Number(match.fulfilment_per_unit)
                : prevM.fulfilmentPerUnit,
            paymentPerUnit:
              match.payment_per_unit !== ""
                ? Number(match.payment_per_unit)
                : prevM.paymentPerUnit,
            marketingAllocation:
              match.marketing_allocation !== ""
                ? Number(match.marketing_allocation)
                : prevM.marketingAllocation
          }
        }
      };
    });

    onUpdateWorkspace({
      ...workspace,
      products: nextProducts,
      imports: [
        {
          id: `imp-${Date.now()}`,
          fileName: fileName || "uploaded_dataset.csv",
          datasetType,
          rowsImported: previewRows.length,
          errorCount: errors.length,
          importedAt: new Date().toISOString().slice(0, 16).replace("T", " ")
        },
        ...workspace.imports
      ],
      updatedAt: new Date().toISOString()
    });
    setImportedMsg(`Imported ${previewRows.length} validated rows into ${workspace.settings.companyName}.`);
    setPreviewRows([]);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-deepgreen">Data Management & Import</h1>
            <p className="text-xs text-muted mt-1">
              Upload CSV or Excel (.xlsx) datasets with missing-value, duplicate, date, and numeric validation.
            </p>
          </div>
          <button
            type="button"
            onClick={downloadSampleCsv}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-ivory border border-line text-deepgreen text-xs font-semibold px-3.5 py-2 rounded-md"
          >
            <Download className="w-3.5 h-3.5 text-forest" />
            Download Synthetic Sample CSV
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="font-semibold text-deepgreen block mb-1">Dataset Type</label>
            <select
              value={datasetType}
              onChange={(e) => setDatasetType(e.target.value)}
              className="w-full bg-ivory border border-line rounded px-3 py-2"
            >
              <option>Product & Sales Ledger</option>
              <option>Pricing History</option>
              <option>Cost Records</option>
              <option>Discount Schedule</option>
              <option>Marketing Campaigns</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="font-semibold text-deepgreen block mb-1">
              Upload CSV / Excel File
            </label>
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gold/60 bg-ivory rounded-md p-3 cursor-pointer hover:border-deepgreen text-deepgreen font-medium">
              <Upload className="w-4 h-4 text-forest" />
              <span>Choose .csv or .xlsx file to validate before import</span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFile}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {importedMsg && (
          <div className="bg-emerald-50 border border-pos/40 text-pos text-xs p-3 rounded flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4" /> {importedMsg}
          </div>
        )}

        {errors.length > 0 && (
          <div className="bg-rose-50 border border-neg/40 text-neg text-xs p-3.5 rounded space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Validation Errors ({errors.length})
            </div>
            {errors.map((err, i) => (
              <div key={i}>• {err}</div>
            ))}
          </div>
        )}

        {previewRows.length > 0 && (
          <div className="bg-ivory border border-line rounded-lg p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-deepgreen">
                Validated Preview ({previewRows.length} rows ready)
              </span>
              <button
                type="button"
                onClick={confirmImport}
                className="bg-deepgreen hover:bg-forest text-champagne font-semibold px-4 py-1.5 rounded"
              >
                Confirm & Apply Import
              </button>
            </div>
            <pre className="bg-white border border-line rounded p-2.5 text-[11px] overflow-x-auto max-h-48">
              {JSON.stringify(previewRows.slice(0, 5), null, 2)}
            </pre>
          </div>
        )}

        {workspace.imports.length > 0 && (
          <div className="space-y-2 text-xs">
            <h2 className="font-bold text-deepgreen">Import Audit Log</h2>
            <div className="border border-line rounded-lg divide-y divide-line">
              {workspace.imports.map((imp) => (
                <div key={imp.id} className="px-3.5 py-2 flex items-center justify-between">
                  <span>
                    <strong>{imp.fileName}</strong> ({imp.datasetType}) — {imp.rowsImported} rows imported
                  </span>
                  <span className="text-muted">{imp.importedAt}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}