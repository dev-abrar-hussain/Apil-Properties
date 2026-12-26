import Image from "next/image";
import Link from "next/link";
import SectionHeader from "../shared/SectionHeader";

export interface DeveloperLogoCard {
  name: string;
  href: string;
  logo: string;
  logoAlt: string;
  description?: string;
}

interface DeveloperLogoGridProps {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  developers: DeveloperLogoCard[];
}

export default function DeveloperLogoGrid({
  title,
  description,
  actionLabel,
  actionHref,
  developers,
}: DeveloperLogoGridProps) {
  if (!developers.length) return null;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader
        title={title}
        description={description}
        actionLabel={actionLabel}
        actionHref={actionHref}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {developers.map((developer) => (
          <Link
            key={developer.href}
            href={developer.href}
            className="group flex min-h-[162px] flex-col rounded-lg border border-[#DFDFDF] bg-white p-5 shadow-[0px_6px_14px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_14px_28px_#00000014]"
          >
            <div className="flex items-center gap-4">
              <div className="relative flex h-14 w-20 shrink-0 items-center justify-center rounded-lg border border-[#ECECEC] bg-[#FBFCFE] p-3">
                <Image
                  src={developer.logo}
                  alt={developer.logoAlt}
                  fill
                  sizes="120px"
                  className="object-contain p-3"
                />
              </div>
              <div className="min-w-0">
                <h3 className="line-clamp-2 text-[18px] font-bold leading-[24px] text-black transition group-hover:text-primary">
                  {developer.name}
                </h3>
                <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                  Developer
                </span>
              </div>
            </div>
            {developer.description ? (
              <p className="mt-4 line-clamp-2 text-sm leading-[21px] text-text">
                {developer.description}
              </p>
            ) : null}
            <span className="mt-auto pt-4 text-sm font-bold text-secondary transition group-hover:text-primary">
              View profile
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
