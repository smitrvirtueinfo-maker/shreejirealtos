"use client";

import React, { useEffect, useState } from "react";
import type { Property } from "@/types/real-estate";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { fetchPropertiesPaginated } from "@/services/api";

interface FeaturedPropertiesSectionProps {
  initialProperties: Property[];
}

export function FeaturedPropertiesSection({
  initialProperties,
}: FeaturedPropertiesSectionProps) {
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPropertiesPaginated({ sort: "featured", perPage: 6 })
      .then((res) => {
        if (!active || res.data.length === 0) return;
        setProperties(res.data);
        setIsLive(true);
      })
      .catch(() => {
        // Keep initial showcase properties if API is offline
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PlaceholderNotice
        className="mt-8"
        title={isLive ? "Live Inventory" : "Advisory Notice"}
        message={
          isLive
            ? "Showing live published Ahmedabad properties managed through the Shreeji Realtors Admin workflow."
            : "Listings below are showcase demonstrations. Verified Ahmedabad inventory syncs through the Admin approval workflow."
        }
      />

      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {properties.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
    </>
  );
}
