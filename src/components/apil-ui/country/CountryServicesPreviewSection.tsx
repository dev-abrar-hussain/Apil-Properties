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
import type { CountryServicePreviewItem } from "@/types/service";
import SectionHeader from "../shared/SectionHeader";

interface CountryServicesPreviewSectionProps {
  locationName: string;
  href: string;
  showAction?: boolean;
  services?: CountryServicePreviewItem[];
}

const icons: Record<string, ComponentType<{ className?: string }>> = {
  "property-management": Home,
  "mortgage-services": HousePlus,
  "golden-visa": ShieldCheck,
  conveyancing: FileCheck2,
  "investment-advisory": BadgeDollarSign,
};

function getServiceIcon(slug: string) {
  return icons[slug] || BriefcaseBusiness;
}

export default function CountryServicesPreviewSection({
  locationName,
  href,
  showAction = true,
  services,
}: CountryServicesPreviewSectionProps) {
  const previewServices = services ?? [];

  if (!previewServices.length) return null;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader
        title={`Real Estate Services in ${locationName}`}
        actionLabel={
          showAction ? `View all services in ${locationName}` : undefined
        }
        actionHref={showAction ? href : undefined}
      />

      <div className="rounded-[16px] border border-[#E6EAF0] bg-white p-4 shadow-[0px_8px_24px_#0000000D] md:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {previewServices.map((service) => {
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
      </div>
    </section>
  );
}
