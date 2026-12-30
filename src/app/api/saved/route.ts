import { NextRequest, NextResponse } from "next/server";
import {
  addSavedSlug,
  getAllProperties,
  getSavedSlugs,
  removeSavedSlug,
} from "@/lib/repository";
import {
  attachSignedClientCookie,
  generateClientId,
  isHttpsRequest,
  readSignedClientId,
} from "@/lib/security";

export async function GET(request: NextRequest) {
  const existingId = readSignedClientId(request);
  if (!existingId) {
    const res = NextResponse.json({ slugs: [] });
    attachSignedClientCookie(res, { secure: isHttpsRequest(request) });
    return res;
  }

  const slugs = await getSavedSlugs(existingId);
  return NextResponse.json({ slugs });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { slug?: string };
    const slug = String(body.slug ?? "").trim().slice(0, 120);
    if (!slug) {
      return NextResponse.json({ error: "Property slug is required." }, { status: 400 });
    }

    const all = await getAllProperties();
    if (!all.some((p) => p.slug === slug)) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    const existingId = readSignedClientId(request);
    const clientId = existingId ?? generateClientId();
    const slugs = await addSavedSlug(clientId, slug);

    const finalRes = NextResponse.json({ slugs }, { status: 201 });
    if (!existingId) {
      attachSignedClientCookie(finalRes, {
        clientId,
        secure: isHttpsRequest(request),
      });
    }
    return finalRes;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const existingId = readSignedClientId(request);
    if (!existingId) {
      return NextResponse.json({ slugs: [] });
    }

    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug")?.trim().slice(0, 120) ?? "";
    if (!slug) {
      return NextResponse.json({ error: "Property slug is required." }, { status: 400 });
    }

    const slugs = await removeSavedSlug(existingId, slug);
    return NextResponse.json({ slugs });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
