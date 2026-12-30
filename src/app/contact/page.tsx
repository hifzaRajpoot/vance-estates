import type { Metadata } from "next";
import { ContactClient } from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with Vance Estates senior partners in New York, London, and Geneva for private viewings, valuations, or off-market sourcing.",
};

export default function ContactPage() {
  return <ContactClient />;
}
