import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MOCK_PROPERTIES } from "@/data/mockData";
import { getProperties, getPropertyBySlug } from "@/services/api";
import { PropertyDetailView } from "@/components/property/PropertyDetailView";

export function generateStaticParams() {
  return MOCK_PROPERTIES.map((property) => ({ slug: property.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fallback = MOCK_PROPERTIES.find((p) => p.slug === slug);
  return {
    title: fallback?.title ?? "Property Details",
    description: fallback?.summary ?? "Shreeji Realtors curated property details.",
  };
}

async function PropertyDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  const allProperties = await getProperties({ perPage: 6 });
  const related = allProperties.filter((p) => p.slug !== property.slug).slice(0, 3);

  return <PropertyDetailView property={property} relatedProperties={related} />;
}

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas pt-36 px-8">
          <div className="mx-auto max-w-[1360px] h-96 animate-pulse rounded-2xl border border-black/10 bg-white" />
        </div>
      }
    >
      <PropertyDetailLoader params={params} />
    </Suspense>
  );
}
