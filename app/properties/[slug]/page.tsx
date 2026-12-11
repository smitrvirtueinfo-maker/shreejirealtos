import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MOCK_PROPERTIES } from "@/data/mockData";
import { getProperties, getPropertyBySlug } from "@/services/api";
import { PropertyDetailView } from "@/components/property/PropertyDetailView";
import {
  RouteTransitionSurface,
  SuspenseEnterTransition,
  SuspenseExitTransition,
} from "@/components/shared/RouteTransition";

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
    <RouteTransitionSurface>
      <Suspense
        fallback={
          <SuspenseExitTransition>
            <div className="min-h-screen bg-canvas">
              <div className="h-80 bg-obsidian" />
              <div className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 lg:px-12">
                <div className="h-96 animate-pulse rounded-[4px] border border-black/10 bg-surface" />
              </div>
            </div>
          </SuspenseExitTransition>
        }
      >
        <SuspenseEnterTransition>
          <PropertyDetailLoader params={params} />
        </SuspenseEnterTransition>
      </Suspense>
    </RouteTransitionSurface>
  );
}
