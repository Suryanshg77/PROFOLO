import { ProfoloWorkspace } from "./types";
import { createDefaultWorkspace } from "./data";

const KEY = "profolo_workspace_v1";

export function loadWorkspace(): ProfoloWorkspace {
  if (typeof window === "undefined") return createDefaultWorkspace();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      const def = createDefaultWorkspace();
      window.localStorage.setItem(KEY, JSON.stringify(def));
      return def;
    }
    const parsed = JSON.parse(raw) as Partial<ProfoloWorkspace>;
    const def = createDefaultWorkspace();
    return {
      ...def,
      ...parsed,
      settings: {
        ...def.settings,
        ...(parsed.settings || {}),
        brandName: parsed.settings?.brandName || "PROFOLO"
      },
      scenarios: {
        conservative: { ...def.scenarios.conservative, ...(parsed.scenarios?.conservative || {}) },
        base: { ...def.scenarios.base, ...(parsed.scenarios?.base || {}) },
        optimistic: { ...def.scenarios.optimistic, ...(parsed.scenarios?.optimistic || {}) }
      },
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : def.products,
      campaigns:
        Array.isArray(parsed.campaigns) && parsed.campaigns.length > 0
          ? parsed.campaigns
          : def.campaigns
    };
  } catch {
    return createDefaultWorkspace();
  }
}

export function saveWorkspace(ws: ProfoloWorkspace) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ws));
  } catch {
    // Ignore storage quota errors
  }
}