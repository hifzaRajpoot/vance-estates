export type Region = "US" | "UK" | "Europe";

export type Currency = "USD" | "GBP" | "EUR";

export type PropertyType =
  | "Penthouse"
  | "Villa"
  | "Estate"
  | "Townhouse"
  | "Chalet"
  | "Manor";

export type PropertyStatus =
  | "Available"
  | "Exclusive"
  | "Off-Market"
  | "Under Offer";

export type OfficeCity = "New York" | "London" | "Geneva";

export type InquiryType =
  | "Private Viewing"
  | "Property Dossier"
  | "Acquisition Advisory"
  | "Off-Market Access"
  | "Valuation";

export interface Property {
  slug: string;
  title: string;
  subtitle: string;
  region: Region;
  country: string;
  city: string;
  neighborhood: string;
  addressDisplay: string;
  propertyType: PropertyType;
  status: PropertyStatus;
  featured: boolean;
  priceUsd: number;
  priceOnRequest?: boolean;
  bedrooms: number;
  bathrooms: number;
  interiorSqft: number;
  lotAcres?: number | null;
  yearBuilt: number;
  architect?: string;
  energyRating?: string;
  images: string[];
  heroImage: string;
  description: string;
  highlights: string[];
  amenities: string[];
  coordinates: {
    lat: number;
    lng: number;
  };
  advisorSlug: string;
  yieldEstimate?: number;
}

export interface Advisor {
  slug: string;
  name: string;
  title: string;
  office: OfficeCity;
  region: Region;
  languages: string[];
  specialties: string[];
  bio: string;
  email: string;
  phone: string;
  salesVolumeUsd: number;
  avatarInitials: string;
  avatarImage?: string;
}

export interface JournalArticle {
  slug: string;
  title: string;
  category: string;
  region: string;
  publishedAt: string;
  readTime: string;
  author: string;
  excerpt: string;
  image: string;
  body: string[];
}

export interface InquiryRecord {
  id: string;
  propertySlug?: string | null;
  propertyTitle?: string | null;
  fullName: string;
  email: string;
  phone?: string;
  preferredOffice: OfficeCity;
  inquiryType: InquiryType;
  preferredCurrency: Currency;
  preferredDate?: string;
  budgetTier?: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface PropertyFilterParams {
  region?: string;
  country?: string;
  type?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  search?: string;
  featured?: boolean;
  sort?: "featured" | "price-desc" | "price-asc" | "area-desc" | "newest";
}
