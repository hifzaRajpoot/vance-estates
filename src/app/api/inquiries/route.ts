import { NextRequest, NextResponse } from "next/server";
import { createInquiry, getInquiries } from "@/lib/repository";
import { checkRateLimit, isAuthorizedAdmin } from "@/lib/security";
import { Currency, InquiryType, OfficeCity } from "@/types/estate";

const VALID_OFFICES = new Set<OfficeCity>(["New York", "London", "Geneva"]);
const VALID_TYPES = new Set<InquiryType>([
  "Private Viewing",
  "Property Dossier",
  "Acquisition Advisory",
  "Off-Market Access",
  "Valuation",
]);
const VALID_CURRENCIES = new Set<Currency>(["USD", "GBP", "EUR"]);

export async function GET(request: NextRequest) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json(
      { error: "Unauthorized. Provide a valid x-admin-api-key header." },
      { status: 401 }
    );
  }

  const inquiries = await getInquiries();
  return NextResponse.json({ count: inquiries.length, inquiries });
}

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(request, "inquiries", 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSec}s before trying again.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    // Honeypot anti-spam trap (hidden field should remain empty)
    if (String(body.website ?? "").trim().length > 0) {
      return NextResponse.json({ message: "Received." }, { status: 201 });
    }

    const fullName = String(body.fullName ?? "").trim().slice(0, 120);
    const email = String(body.email ?? "").trim().slice(0, 180);
    const phone = body.phone ? String(body.phone).trim().slice(0, 40) : undefined;
    const message = String(body.message ?? "").trim().slice(0, 2000);

    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { error: "Please provide your full name." },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!message || message.length < 8) {
      return NextResponse.json(
        { error: "Please share a brief note regarding your inquiry." },
        { status: 400 }
      );
    }

    const rawOffice = String(body.preferredOffice ?? "New York") as OfficeCity;
    const rawType = String(body.inquiryType ?? "Private Viewing") as InquiryType;
    const rawCurrency = String(body.preferredCurrency ?? "USD") as Currency;

    const { record, mode } = await createInquiry({
      propertySlug: body.propertySlug ? String(body.propertySlug).slice(0, 120) : null,
      propertyTitle: body.propertyTitle ? String(body.propertyTitle).slice(0, 180) : null,
      fullName,
      email,
      phone,
      preferredOffice: VALID_OFFICES.has(rawOffice) ? rawOffice : "New York",
      inquiryType: VALID_TYPES.has(rawType) ? rawType : "Private Viewing",
      preferredCurrency: VALID_CURRENCIES.has(rawCurrency) ? rawCurrency : "USD",
      preferredDate: body.preferredDate ? String(body.preferredDate).slice(0, 20) : undefined,
      budgetTier: body.budgetTier ? String(body.budgetTier).slice(0, 40) : undefined,
      message,
    });

    return NextResponse.json(
      {
        message: "Your private consultation request has been received.",
        dataSource: mode,
        inquiry: { id: record.id, status: record.status, createdAt: record.createdAt },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process inquiry payload." },
      { status: 400 }
    );
  }
}
