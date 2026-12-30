import {
  getAllAdvisors,
  getAllProperties,
  getJournalArticles,
} from "@/lib/repository";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [properties, advisors, articles] = await Promise.all([
    getAllProperties(),
    getAllAdvisors(),
    getJournalArticles(),
  ]);

  return (
    <HomeClient
      properties={properties}
      advisors={advisors}
      articles={articles}
    />
  );
}
