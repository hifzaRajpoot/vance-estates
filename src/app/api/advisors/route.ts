import { NextResponse } from "next/server";
import { getAllAdvisors } from "@/lib/repository";

export async function GET() {
  const advisors = await getAllAdvisors();
  return NextResponse.json({ count: advisors.length, advisors });
}
