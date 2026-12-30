import { cache } from "react";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import propertiesSeed from "@/data/properties.json";
import advisorsSeed from "@/data/advisors.json";
import journalSeed from "@/data/journal.json";
import {
  Advisor,
  InquiryRecord,
  JournalArticle,
  Property,
  PropertyFilterParams,
} from "@/types/estate";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase";

// Store local JSON runtime records outside src/ so Next.js HMR never reloads on writes.
const DATA_DIR = path.join(process.cwd(), ".data");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");
const NEWSLETTER_FILE = path.join(DATA_DIR, "newsletter.json");

const memoryInquiries: InquiryRecord[] = [];
const memoryNewsletter = new Set<string>();
const memorySaved = new Map<string, Set<string>>();

// Serialized atomic file writer to avoid concurrent read-modify-write corruption.
let writeQueue: Promise<void> = Promise.resolve();

async function atomicWriteJson(targetFile: string, data: unknown): Promise<void> {
  const task = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpFile = `${targetFile}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmpFile, targetFile);
  });
  writeQueue = task.catch(() => undefined);
  return task;
}

function redactConfidentialPrice(property: Property): Property {
  if (!property.priceOnRequest) return property;
  return { ...property, priceUsd: 0 };
}

function parsePublishedMonth(label: string): number {
  const parsed = Date.parse(`1 ${label}`);
  return Number.isFinite(parsed) ? parsed : 0;
}

function mapSupabaseProperty(row: Record<string, unknown>): Property {
  const priceOnRequest = Boolean(row.price_on_request);
  return {
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle),
    region: row.region as Property["region"],
    country: String(row.country),
    city: String(row.city),
    neighborhood: String(row.neighborhood),
    addressDisplay: String(row.address_display),
    propertyType: row.property_type as Property["propertyType"],
    status: row.status as Property["status"],
    featured: Boolean(row.featured),
    priceUsd: priceOnRequest ? 0 : Number(row.price_usd),
    priceOnRequest,
    bedrooms: Number(row.bedrooms),
    bathrooms: Number(row.bathrooms),
    interiorSqft: Number(row.interior_sqft),
    lotAcres: row.lot_acres == null ? null : Number(row.lot_acres),
    yearBuilt: Number(row.year_built),
    architect: row.architect ? String(row.architect) : undefined,
    energyRating: row.energy_rating ? String(row.energy_rating) : undefined,
    images: Array.isArray(row.images) ? row.images.map(String) : [],
    heroImage: String(row.hero_image),
    description: String(row.description),
    highlights: Array.isArray(row.highlights) ? row.highlights.map(String) : [],
    amenities: Array.isArray(row.amenities) ? row.amenities.map(String) : [],
    coordinates: (row.coordinates as { lat: number; lng: number }) ?? { lat: 0, lng: 0 },
    advisorSlug: String(row.advisor_slug ?? "eleanor-vance"),
    yieldEstimate: row.yield_estimate == null ? undefined : Number(row.yield_estimate),
  };
}

function mapSupabaseAdvisor(row: Record<string, unknown>): Advisor {
  return {
    slug: String(row.slug),
    name: String(row.name),
    title: String(row.title),
    office: row.office as Advisor["office"],
    region: row.region as Advisor["region"],
    languages: Array.isArray(row.languages) ? row.languages.map(String) : [],
    specialties: Array.isArray(row.specialties) ? row.specialties.map(String) : [],
    bio: String(row.bio),
    email: String(row.email),
    phone: String(row.phone),
    salesVolumeUsd: Number(row.sales_volume_usd ?? 0),
    avatarInitials: String(row.avatar_initials ?? "VE"),
    avatarImage: row.avatar_image ? String(row.avatar_image) : undefined,
  };
}

export const getAllProperties = cache(async (): Promise<Property[]> => {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<Record<string, unknown>[]>(
      "properties?select=*&order=featured.desc,price_usd.desc",
      { revalidate: 60 }
    );
    if (rows && rows.length > 0) {
      return rows.map(mapSupabaseProperty);
    }
  }
  return (propertiesSeed as Property[]).map(redactConfidentialPrice);
});

export async function getFilteredProperties(
  filters: PropertyFilterParams = {}
): Promise<Property[]> {
  let list = [...(await getAllProperties())];

  if (filters.region && filters.region !== "All") {
    list = list.filter(
      (p) => p.region.toLowerCase() === filters.region!.toLowerCase()
    );
  }

  if (filters.country && filters.country !== "All") {
    list = list.filter(
      (p) => p.country.toLowerCase() === filters.country!.toLowerCase()
    );
  }

  if (filters.type && filters.type !== "All") {
    list = list.filter(
      (p) => p.propertyType.toLowerCase() === filters.type!.toLowerCase()
    );
  }

  if (filters.status && filters.status !== "All") {
    list = list.filter(
      (p) => p.status.toLowerCase() === filters.status!.toLowerCase()
    );
  }

  if (filters.featured) {
    list = list.filter((p) => p.featured);
  }

  if (typeof filters.minPrice === "number" && Number.isFinite(filters.minPrice) && filters.minPrice >= 0) {
    list = list.filter((p) => !p.priceOnRequest && p.priceUsd >= filters.minPrice!);
  }

  if (typeof filters.maxPrice === "number" && Number.isFinite(filters.maxPrice) && filters.maxPrice >= 0) {
    list = list.filter((p) => !p.priceOnRequest && p.priceUsd <= filters.maxPrice!);
  }

  if (typeof filters.beds === "number" && Number.isFinite(filters.beds) && filters.beds > 0) {
    list = list.filter((p) => p.bedrooms >= filters.beds!);
  }

  if (filters.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().slice(0, 100).toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.neighborhood.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        p.propertyType.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    );
  }

  switch (filters.sort) {
    case "price-desc":
      list.sort((a, b) => {
        if (a.priceOnRequest !== b.priceOnRequest) return a.priceOnRequest ? 1 : -1;
        return b.priceUsd - a.priceUsd;
      });
      break;
    case "price-asc":
      list.sort((a, b) => {
        if (a.priceOnRequest !== b.priceOnRequest) return a.priceOnRequest ? 1 : -1;
        return a.priceUsd - b.priceUsd;
      });
      break;
    case "area-desc":
      list.sort((a, b) => b.interiorSqft - a.interiorSqft);
      break;
    case "newest":
      list.sort((a, b) => b.yearBuilt - a.yearBuilt);
      break;
    case "featured":
    default:
      list.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.priceOnRequest !== b.priceOnRequest) return a.priceOnRequest ? 1 : -1;
        return b.priceUsd - a.priceUsd;
      });
      break;
  }

  return list;
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  const all = await getAllProperties();
  return all.find((p) => p.slug === slug) ?? null;
}

export const getAllAdvisors = cache(async (): Promise<Advisor[]> => {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<Record<string, unknown>[]>(
      "advisors?select=*&order=sales_volume_usd.desc",
      { revalidate: 60 }
    );
    if (rows && rows.length > 0) {
      return rows.map(mapSupabaseAdvisor);
    }
  }
  return advisorsSeed as Advisor[];
});

export async function getAdvisorBySlug(slug: string): Promise<Advisor | null> {
  const all = await getAllAdvisors();
  const match = all.find((a) => a.slug === slug);
  if (!match && all[0]) {
    console.warn(`[Repository] Advisor slug "${slug}" not found; falling back to ${all[0].slug}`);
  }
  return match ?? all[0] ?? null;
}

export const getJournalArticles = cache(async (): Promise<JournalArticle[]> => {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<Record<string, unknown>[]>(
      "journal_articles?select=*&order=published_date.desc.nullslast,slug.asc",
      { revalidate: 60 }
    );
    if (rows && rows.length > 0) {
      return rows
        .map((row) => ({
          slug: String(row.slug),
          title: String(row.title),
          category: String(row.category),
          region: String(row.region),
          publishedAt: String(row.published_at),
          readTime: String(row.read_time),
          author: String(row.author),
          excerpt: String(row.excerpt),
          image: String(row.image),
          body: Array.isArray(row.body) ? row.body.map(String) : [],
        }))
        .sort((a, b) => parsePublishedMonth(b.publishedAt) - parsePublishedMonth(a.publishedAt));
    }
  }
  return [...(journalSeed as JournalArticle[])].sort(
    (a, b) => parsePublishedMonth(b.publishedAt) - parsePublishedMonth(a.publishedAt)
  );
});

async function readLocalInquiries(): Promise<InquiryRecord[]> {
  try {
    const raw = await fs.readFile(INQUIRIES_FILE, "utf8");
    const parsed = JSON.parse(raw) as InquiryRecord[];
    const merged = [...memoryInquiries];
    for (const item of parsed) {
      if (!merged.some((m) => m.id === item.id)) {
        merged.push(item);
      }
    }
    return merged.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [...memoryInquiries];
  }
}

export async function getInquiries(): Promise<InquiryRecord[]> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<Record<string, unknown>[]>(
      "inquiries?select=*&order=created_at.desc&limit=100",
      { useServiceRole: true }
    );
    if (rows) {
      return rows.map((r) => ({
        id: String(r.id),
        propertySlug: r.property_slug ? String(r.property_slug) : null,
        propertyTitle: r.property_title ? String(r.property_title) : null,
        fullName: String(r.full_name),
        email: String(r.email),
        phone: r.phone ? String(r.phone) : undefined,
        preferredOffice: r.preferred_office as InquiryRecord["preferredOffice"],
        inquiryType: r.inquiry_type as InquiryRecord["inquiryType"],
        preferredCurrency: r.preferred_currency as InquiryRecord["preferredCurrency"],
        preferredDate: r.preferred_date ? String(r.preferred_date) : undefined,
        budgetTier: r.budget_tier ? String(r.budget_tier) : undefined,
        message: String(r.message),
        status: String(r.status ?? "Received"),
        createdAt: String(r.created_at),
      }));
    }
  }
  return readLocalInquiries();
}

export async function createInquiry(
  input: Omit<InquiryRecord, "id" | "status" | "createdAt">
): Promise<{ record: InquiryRecord; mode: "supabase" | "local-json" }> {
  const record: InquiryRecord = {
    ...input,
    id: crypto.randomUUID(),
    status: "Received",
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const inserted = await supabaseRest<Record<string, unknown>[]>("inquiries", {
      method: "POST",
      useServiceRole: true,
      body: JSON.stringify({
        property_slug: record.propertySlug ?? null,
        property_title: record.propertyTitle ?? null,
        full_name: record.fullName,
        email: record.email,
        phone: record.phone ?? null,
        preferred_office: record.preferredOffice,
        inquiry_type: record.inquiryType,
        preferred_currency: record.preferredCurrency,
        preferred_date: record.preferredDate ?? null,
        budget_tier: record.budgetTier ?? null,
        message: record.message,
        status: record.status,
      }),
    });

    if (inserted && inserted[0]) {
      return {
        record: { ...record, id: String(inserted[0].id ?? record.id) },
        mode: "supabase",
      };
    }
  }

  memoryInquiries.unshift(record);
  try {
    const existing = await readLocalInquiries();
    const deduped = [record, ...existing.filter((item) => item.id !== record.id)].slice(0, 200);
    await atomicWriteJson(INQUIRIES_FILE, deduped);
  } catch {
    // Graceful in-memory fallback on read-only serverless environments
  }

  return { record, mode: "local-json" };
}

export async function createNewsletterSubscriber(
  email: string
): Promise<{ email: string; duplicate: boolean; mode: "supabase" | "local-json" }> {
  const normalized = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const inserted = await supabaseRest<Record<string, unknown>[]>(
      "newsletter_subscribers?on_conflict=email",
      {
        method: "POST",
        useServiceRole: true,
        headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
        body: JSON.stringify({ email: normalized }),
      }
    );
    if (inserted !== null) {
      return {
        email: normalized,
        duplicate: inserted.length === 0,
        mode: "supabase",
      };
    }
  }

  let existing: { email: string; createdAt: string }[] = [];
  try {
    const raw = await fs.readFile(NEWSLETTER_FILE, "utf8");
    existing = JSON.parse(raw) as { email: string; createdAt: string }[];
  } catch {
    existing = [];
  }

  if (memoryNewsletter.has(normalized) || existing.some((item) => item.email === normalized)) {
    memoryNewsletter.add(normalized);
    return { email: normalized, duplicate: true, mode: "local-json" };
  }

  memoryNewsletter.add(normalized);
  try {
    const next = [{ email: normalized, createdAt: new Date().toISOString() }, ...existing].slice(0, 500);
    await atomicWriteJson(NEWSLETTER_FILE, next);
  } catch {
    // In-memory fallback
  }

  return { email: normalized, duplicate: false, mode: "local-json" };
}

export async function getSavedSlugs(clientId: string): Promise<string[]> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<{ property_slug: string }[]>(
      `saved_properties?client_id=eq.${encodeURIComponent(clientId)}&select=property_slug`,
      { useServiceRole: true }
    );
    if (rows) return rows.map((r) => r.property_slug);
  }
  return Array.from(memorySaved.get(clientId) ?? []);
}

export async function addSavedSlug(
  clientId: string,
  propertySlug: string
): Promise<string[]> {
  if (isSupabaseConfigured()) {
    await supabaseRest("saved_properties?on_conflict=client_id,property_slug", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
      useServiceRole: true,
      body: JSON.stringify({ client_id: clientId, property_slug: propertySlug }),
    });
    return getSavedSlugs(clientId);
  }
  const set = memorySaved.get(clientId) ?? new Set<string>();
  set.add(propertySlug);
  memorySaved.set(clientId, set);
  return Array.from(set);
}

export async function removeSavedSlug(
  clientId: string,
  propertySlug: string
): Promise<string[]> {
  if (isSupabaseConfigured()) {
    await supabaseRest(
      `saved_properties?client_id=eq.${encodeURIComponent(
        clientId
      )}&property_slug=eq.${encodeURIComponent(propertySlug)}`,
      { method: "DELETE", useServiceRole: true }
    );
    return getSavedSlugs(clientId);
  }
  const set = memorySaved.get(clientId) ?? new Set<string>();
  set.delete(propertySlug);
  memorySaved.set(clientId, set);
  return Array.from(set);
}
