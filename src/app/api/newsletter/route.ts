import { NextRequest, NextResponse } from "next/server";
import { createNewsletterSubscriber } from "@/lib/repository";
import { checkRateLimit } from "@/lib/security";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(request, "newsletter", 8, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { email?: string; website?: string };
    if (String(body.website ?? "").trim().length > 0) {
      return NextResponse.json({ message: "Subscribed." }, { status: 201 });
    }

    const email = String(body.email ?? "").trim().slice(0, 180);
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const result = await createNewsletterSubscriber(email);
    return NextResponse.json(
      {
        message: result.duplicate
          ? "You are already subscribed to quarterly briefings."
          : "Subscribed to quarterly architectural briefings.",
        dataSource: result.mode,
        duplicate: result.duplicate,
      },
      { status: result.duplicate ? 200 : 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process subscription." },
      { status: 400 }
    );
  }
}
