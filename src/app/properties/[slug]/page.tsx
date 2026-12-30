import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAdvisorBySlug,
  getAllProperties,
  getPropertyBySlug,
} from "@/lib/repository";
import { PropertyDetailClient } from "@/components/PropertyDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) {
    return {
      title: "Residence Not Found",
      description: "The requested residence dossier is no longer available.",
    };
  }

  return {
    title: `${property.title} — ${property.city}`,
    description: property.subtitle || property.description.slice(0, 155),
    openGraph: {
      title: `${property.title} | Vance Estates`,
      description: property.subtitle || property.description.slice(0, 155),
      images: [
        {
          url: property.heroImage,
          alt: `${property.title} in ${property.city}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${property.title} | Vance Estates`,
      description: property.subtitle || property.description.slice(0, 155),
      images: [property.heroImage],
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  const [advisor, allProperties] = await Promise.all([
    getAdvisorBySlug(property.advisorSlug),
    getAllProperties(),
  ]);

  const similarProperties = allProperties
    .filter((p) => p.slug !== property.slug)
    .sort((a, b) => (a.region === property.region ? -1 : b.region === property.region ? 1 : 0))
    .slice(0, 3);

  return (
    <PropertyDetailClient
      property={property}
      advisor={
        advisor ?? {
          slug: "eleanor-vance",
          name: "Eleanor Vance",
          title: "Founder & Managing Partner",
          office: "New York",
          region: "US",
          languages: ["English", "French"],
          specialties: ["Ultra-Prime Penthouses"],
          bio: "",
          email: "eleanor.vance@vance-estates.com",
          phone: "+1 (212) 555-0194",
          salesVolumeUsd: 2100000000,
          avatarInitials: "EV",
          avatarImage: "/images/advisor-eleanor.jpg",
        }
      }
      similarProperties={similarProperties}
    />
  );
}
