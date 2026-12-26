import Link from "next/link";
import ImageComponent from "@/ar_components/ui/ImageComponent";
import {
  formatArabicProjectPrice,
  toArabicDigits,
} from "@/utils/arabicFormat";

interface CountryProjectCardProps {
  project: any;
}

function getDisplayText(value: unknown, fallback = "غير متوفر"): string {
  if (value === null || value === undefined) return fallback;

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    const text = String(value).trim();
    return text || fallback;
  }

  if (Array.isArray(value)) {
    const text = value
      .map((item) => getDisplayText(item, ""))
      .filter(Boolean)
      .join(" ");
    return text || fallback;
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const localizedValue = record.ar ?? record.en;

    return getDisplayText(
      record.name ??
        record.title ??
        record.label ??
        record.value ??
        record.description ??
        localizedValue ??
        record.slug,
      fallback,
    );
  }

  return fallback;
}

export default function CountryProjectCard({
  project,
}: CountryProjectCardProps) {
  const projectName = getDisplayText(project.project_name);
  const slug = getDisplayText(project.slug, "#");
  const devName = getDisplayText(project.developer?.name);
  const projectImage = getDisplayText(project.project_image, "");
  const imgAlt = getDisplayText(project.project_img_alt, projectName);
  const communityName = getDisplayText(project.community_area?.name, "");
  const categories = Array.isArray(project.categories)
    ? project.categories
    : [];
  const cityName =
    typeof project.city === "object" ? project.city?.name : project.city;
  const isDubai = cityName?.toLowerCase() === "dubai";

  const startingPrice = getDisplayText(project.top_card?.starting_price, "");
  const handover = getDisplayText(project.top_card?.handover, "");
  const paymentPlan = getDisplayText(project.top_card?.payment_ratio, "");
  const projectHref = `/ar/projects/${slug}`;
  const labels = {
    onRequest: "عند الطلب",
    noImage: "لا توجد صورة",
    dldVerified: "موثق من DLD",
    startingFrom: "يبدأ من",
    paymentPlan: "خطة الدفع",
    handover: "التسليم",
  };

  const formatCardStaticValue = (val: string) => {
    if (!val) return labels.onRequest;
    const lower = val.trim().toLowerCase();
    if (lower === "on request") return labels.onRequest;
    if (lower === "to be announced") return "يعلن لاحقا";
    if (lower === "coming soon") return "قريبا";
    if (lower === "n/a") return "غير متوفر";
    return val;
  };

  const formatPrice = (price: string | number | null) => {
    return formatArabicProjectPrice(price, "AED", labels.onRequest);
  };

  return (
    <Link href={slug === "#" ? "#" : projectHref}>
      <div className="group overflow-hidden rounded-xl bg-white shadow-md transition-all duration-300 hover:shadow-xl">
        <div className="relative h-56 overflow-hidden">
          {projectImage ? (
            <ImageComponent
              src={projectImage}
              alt={imgAlt}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-200">
              <span className="text-sm text-gray-400">{labels.noImage}</span>
            </div>
          )}

          {isDubai && (
            <div className="absolute left-3 top-3 rounded-full bg-green-500 px-2.5 py-1 text-xs font-semibold text-white shadow-lg">
              {labels.dldVerified}
            </div>
          )}

          {categories.length > 0 ? (
            <div className="absolute right-3 top-3 flex max-w-[60%] flex-wrap justify-end gap-1">
              {categories.map((cat: any) => (
                <span
                  key={cat.id || cat.slug}
                  className="rounded bg-white/90 px-2 py-0.5 text-[10px] font-medium text-gray-800 shadow-md backdrop-blur-sm"
                >
                  {getDisplayText(cat.name)}
                </span>
              ))}
            </div>
          ) : null}

          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <div className="text-white">
              <div className="text-xs opacity-90">{labels.startingFrom}</div>
              <div className="text-xl font-bold">
                {formatPrice(startingPrice)}
              </div>
            </div>
          </div>
        </div>

        <div className="p-4">
          <h3 className="mb-2 line-clamp-1 text-lg font-bold text-gray-900 transition-colors group-hover:text-primary">
            {projectName}
          </h3>

          <div className="mb-4 flex items-center justify-between gap-2 text-xs text-gray-600">
            <div className="flex min-w-0 flex-1 items-center gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="shrink-0"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="truncate">
                {formatCardStaticValue(communityName)}
              </span>
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-end gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="shrink-0"
              >
                <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
                <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
              </svg>
              <span className="truncate text-right font-medium">{devName}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-gray-100 pt-3">
            <div className="rounded-lg bg-gray-50 p-2.5">
              <div className="mb-1 text-[10px] text-gray-500">
                {labels.paymentPlan}
              </div>
              <div className="text-xs font-bold text-primary">
                {formatCardStaticValue(paymentPlan)}
              </div>
            </div>
            <div className="rounded-lg bg-gray-50 p-2.5">
              <div className="mb-1 text-[10px] text-gray-500">
                {labels.handover}
              </div>
              <div className="text-xs font-bold text-primary">
                {toArabicDigits(formatCardStaticValue(handover))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
