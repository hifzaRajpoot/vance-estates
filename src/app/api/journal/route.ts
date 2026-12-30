import { NextResponse } from "next/server";
import { getJournalArticles } from "@/lib/repository";

export async function GET() {
  const articles = await getJournalArticles();
  return NextResponse.json({ count: articles.length, articles });
}
