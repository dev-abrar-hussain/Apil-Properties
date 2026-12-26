import Link from "next/link";
import type { CityIntentImageCard } from "@/data/ar/cities";
import SectionHeader from "../shared/SectionHeader";
import { decodeHtmlEntities } from "@/utils/htmlEntities";
import { formatPropertyIntentCardTitle } from "@/utils/propertyIntentCardTitle";

const toneClassNames = [
  "border-primary/25 bg-primary/10",
  "border-secondary/15 bg-sec_bg",
  "border-secondary/20 bg-secondary/10",
  "border-primary/35 bg-primary/15",
];

interface CityIntentSectionProps {
  title: string;
  items: CityIntentImageCard[];
  locationName: string;
}

function getIntentDescription(item: CityIntentImageCard) {
  const href = item.href.toLowerCase();
  const title = decodeHtmlEntities(item.title).toLowerCase();

  if (href.includes("/offplan") || title.includes("off-plan")) {
    return "اكتشف فرص الإطلاق الجديدة";
  }

  if (href.includes("/resale") || title.includes("resale")) {
    return "قارن عقارات إعادة البيع الجاهزة";
  }

  return "تصفح خيارات العقارات المتاحة";
}

function getIntentCtaLabel(ctaLabel?: string) {
  if (
    !ctaLabel ||
    ctaLabel.trim().toLowerCase() === "explore now" ||
    ctaLabel.trim().toLowerCase() === "explore"
  ) {
    return "استكشف الآن";
  }
  return decodeHtmlEntities(ctaLabel);
}

function getIntentTitle(title: string, href: string, locationName: string) {
  const formattedTitle = formatPropertyIntentCardTitle(
    decodeHtmlEntities(title),
    href,
    locationName,
    "ar",
  );
  if (formattedTitle !== title) return formattedTitle;

  let cleanTitle = decodeHtmlEntities(title);

  if (cleanTitle.includes("Properties for Sale in ")) {
    cleanTitle = cleanTitle.replace("Properties for Sale in ", "عقارات للبيع في ");
  }
  if (cleanTitle.includes("Off-Plan Properties in ")) {
    cleanTitle = cleanTitle.replace("Off-Plan Properties in ", "عقارات على الخارطة في ");
  }
  if (cleanTitle.includes("Resale Properties in ")) {
    cleanTitle = cleanTitle.replace("Resale Properties in ", "عقارات إعادة البيع في ");
  }
  if (cleanTitle.includes("Off-Plan in ")) {
    cleanTitle = cleanTitle.replace("Off-Plan in ", "عقارات على الخارطة في ");
  }
  if (cleanTitle.includes("Resale in ")) {
    cleanTitle = cleanTitle.replace("Resale in ", "عقارات إعادة البيع في ");
  }

  cleanTitle = cleanTitle
    .replace(/\bDubai\b/gi, "دبي")
    .replace(/\bAbu Dhabi\b/gi, "أبوظبي")
    .replace(/\bSharjah\b/gi, "الشارقة")
    .replace(/\bRas Al Khaimah\b/gi, "رأس الخيمة")
    .replace(/\bAjman\b/gi, "عجمان")
    .replace(/\bFujairah\b/gi, "الفجيرة")
    .replace(/\bUmm Al Quwain\b/gi, "أم القيوين");

  cleanTitle = cleanTitle.replace(
    /عقارات للبيع في\s+عقارات للبيع في/g,
    "عقارات للبيع في",
  );
  cleanTitle = cleanTitle.replace(
    /عقارات على الخارطة في\s+عقارات على الخارطة في/g,
    "عقارات على الخارطة في",
  );
  cleanTitle = cleanTitle.replace(
    /عقارات إعادة البيع في\s+عقارات إعادة البيع في/g,
    "عقارات إعادة البيع في",
  );

  return cleanTitle;
}

export default function CityIntentSection({
  title,
  items,
  locationName,
}: CityIntentSectionProps) {
  if (!items.length) {
    return null;
  }

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader title={title} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => {
          const cardTitle = getIntentTitle(
            item.title,
            item.href,
            locationName,
          );

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-[14px] border p-5 shadow-[0px_6px_10px_#0000000D] transition hover:-translate-y-0.5 hover:shadow-[0px_10px_24px_#0000001A] ${
                toneClassNames[index % toneClassNames.length]
              }`}
            >
              <h3
                title={cardTitle}
                className="line-clamp-2 min-h-[50px] break-words text-[18px] font-bold leading-[25px] text-black"
              >
                {cardTitle}
              </h3>
              <p className="mt-3 text-sm font-semibold text-text/75">
                {getIntentDescription(item)}
              </p>
              <span className="mt-6 inline-flex text-sm font-bold text-secondary">
                {getIntentCtaLabel(item.ctaLabel)}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
