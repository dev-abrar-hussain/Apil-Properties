import Link from "next/link";
import { decodeHtmlEntities } from "@/utils/htmlEntities";
import { prefixArabicPath } from "@/utils/arabicRoutes";
import { formatPropertiesSectionTitle } from "@/utils/propertiesSectionTitle";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  align?: "left" | "center";
}

export default function SectionHeader({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
  align = "left",
}: SectionHeaderProps) {
  const cleanEyebrow = decodeHtmlEntities(eyebrow);
  const cleanTitle = formatPropertiesSectionTitle(
    decodeHtmlEntities(title),
    "ar",
  );
  const cleanDescription = decodeHtmlEntities(description);
  const cleanActionLabel = decodeHtmlEntities(actionLabel);
  const resolvedActionHref = actionHref
    ? prefixArabicPath(actionHref)
    : undefined;

  return (
    <div
      className={`mb-5 flex flex-col gap-3 md:mb-6 md:flex-row md:items-end md:justify-between ${
        align === "center" ? "text-center md:text-center" : "text-left"
      }`}
    >
      <div className={align === "center" ? "mx-auto max-w-3xl" : "max-w-3xl"}>
        {cleanEyebrow ? (
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
            {cleanEyebrow}
          </p>
        ) : null}
        <h2 className="text-[24px] font-bold leading-[32px] text-black md:text-[34px] md:leading-[42px]">
          {cleanTitle}
        </h2>
        {cleanDescription ? (
          <p className="mt-2 text-[15px] leading-[24px] text-text/80 md:text-[17px] md:leading-[26px]">
            {cleanDescription}
          </p>
        ) : null}
      </div>

      {cleanActionLabel && resolvedActionHref ? (
        <Link
          href={resolvedActionHref}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-[#DFDFDF] bg-white px-4 text-sm font-semibold text-secondary shadow-sm transition hover:border-primary hover:text-primary"
        >
          {cleanActionLabel}
        </Link>
      ) : null}
    </div>
  );
}
