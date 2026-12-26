"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  BriefcaseBusiness,
  FileCheck2,
  Home,
  HousePlus,
  ShieldCheck,
} from "lucide-react";
import type { ComponentType } from "react";
import PropertyCard from "@/en_components/PropertyCard";
import type { CountryServicePreviewItem } from "@/types/service";
import type { IProperty } from "@/types/property";
import SectionHeader from "./SectionHeader";

interface CategoryServicesPropertiesTabsProps {
  locationName: string;
  servicesLocationName?: string;
  propertiesLocationName?: string;
  services: CountryServicePreviewItem[];
  properties: IProperty[];
  servicesHref: string;
  propertiesHref: string;
}

const serviceIcons: Record<string, ComponentType<{ className?: string }>> = {
  "property-management": Home,
  "mortgage-services": HousePlus,
  "golden-visa": ShieldCheck,
  conveyancing: FileCheck2,
  "investment-advisory": BadgeDollarSign,
};

function getServiceIcon(slug: string) {
  return serviceIcons[slug] || BriefcaseBusiness;
}

export default function CategoryServicesPropertiesTabs({
  locationName,
  servicesLocationName,
  propertiesLocationName,
  services,
  properties,
  servicesHref,
  propertiesHref,
}: CategoryServicesPropertiesTabsProps) {
  const serviceLabel = servicesLocationName || locationName;
  const propertyLabel = propertiesLocationName || locationName;

  if (!services.length && !properties.length) return null;

  return (
    <div className="custom-container px-4 py-7 md:py-10">
      {services.length ? (
        <section className="mb-8 md:mb-10">
          <SectionHeader
            title={`Real Estate Services in ${serviceLabel}`}
            actionLabel={`View all services in ${serviceLabel}`}
            actionHref={servicesHref}
          />

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => {
              const Icon = getServiceIcon(service.slug);

              return (
                <Link
                  key={`${service.id}-${service.slug}`}
                  href={service.href}
                  className="group flex min-h-[168px] flex-col rounded-[12px] border border-[#E6EAF0] bg-[#FBFCFE] p-5 transition hover:-translate-y-0.5 hover:border-primary hover:bg-white hover:shadow-[0px_10px_24px_#00000012]"
                >
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-text/40 transition group-hover:translate-x-1 group-hover:text-primary" />
                  </div>

                  {service.eyebrow ? (
                    <p className="mb-2 line-clamp-1 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                      {service.eyebrow}
                    </p>
                  ) : null}

                  <h3 className="text-[17px] font-bold leading-[23px] text-secondary">
                    {service.title}
                  </h3>

                  {service.description ? (
                    <p className="mt-2 line-clamp-3 text-sm leading-[21px] text-text/75">
                      {service.description}
                    </p>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {properties.length ? (
        <section>
          <SectionHeader
            title={`Properties in ${propertyLabel}`}
            actionLabel={`View all properties in ${propertyLabel}`}
            actionHref={propertiesHref}
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {properties.slice(0, 3).map((property) => (
              <PropertyCard
                key={property.slug || property.id}
                property={property}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
