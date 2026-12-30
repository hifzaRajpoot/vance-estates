import { NextRequest, NextResponse } from "next/server";
import { getFilteredProperties } from "@/lib/repository";
import { PropertyFilterParams } from "@/types/estate";

function parseNonNegativeNumber(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return undefined;
  return num;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const validSorts = new Set([
    "featured",
    "price-desc",
    "price-asc",
    "area-desc",
    "newest",
  ]);
  const sortParam = searchParams.get("sort");
  const rawSearch = searchParams.get("search") ?? undefined;

  const filters: PropertyFilterParams = {
    region: searchParams.get("region")?.slice(0, 40) ?? undefined,
    country: searchParams.get("country")?.slice(0, 60) ?? undefined,
    type: searchParams.get("type")?.slice(0, 40) ?? undefined,
    status: searchParams.get("status")?.slice(0, 40) ?? undefined,
    search: rawSearch ? rawSearch.slice(0, 100) : undefined,
    featured: searchParams.get("featured") === "true",
    minPrice: parseNonNegativeNumber(searchParams.get("minPrice")),
    maxPrice: parseNonNegativeNumber(searchParams.get("maxPrice")),
    beds: parseNonNegativeNumber(searchParams.get("beds")),
    sort:
      sortParam && validSorts.has(sortParam)
        ? (sortParam as PropertyFilterParams["sort"])
        : "featured",
  };

  const properties = await getFilteredProperties(filters);

  return NextResponse.json({
    count: properties.length,
    properties,
  });
}
