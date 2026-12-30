import { NextResponse } from "next/server";
import { probeSupabaseHealth } from "@/lib/supabase";

export async function GET() {
  const probe = await probeSupabaseHealth();
  const dataSource = probe.configured && probe.reachable ? "supabase" : "local-json";

  return NextResponse.json({
    status: probe.configured && !probe.reachable ? "degraded" : "ok",
    service: "Vance Estates API",
    dataSource,
    supabase: probe,
    timestamp: new Date().toISOString(),
  });
}
