import { NextResponse } from "next/server";
import { createDefaultWorkspace } from "@/lib/data";

export async function GET() {
  const dbConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  return NextResponse.json({
    storageMode: dbConfigured ? "supabase_postgres" : "browser_local",
    defaultWorkspace: createDefaultWorkspace()
  });
}