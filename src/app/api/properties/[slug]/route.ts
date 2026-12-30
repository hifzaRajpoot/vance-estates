import { NextResponse } from "next/server";
import { getAdvisorBySlug, getPropertyBySlug } from "@/lib/repository";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const property = await getPropertyBySlug(slug);

  if (!property) {
    return NextResponse.json(
      { error: "Residence not found" },
      { status: 404 }
    );
  }

  const advisor = await getAdvisorBySlug(property.advisorSlug);

  return NextResponse.json({ property, advisor });
}
