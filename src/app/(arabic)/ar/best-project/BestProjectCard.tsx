import Image from "next/image";
import Link from "next/link";
import type { PropertyData, AnalysisData } from "./BestProjectContent";
import PriceTrendChart from "./PriceTrendChart";
import CreateAlertPopup from "@/ar_components/inquiry/CreateAlert";

interface BestProjectCardProps {
  property: PropertyData;
  analysis: AnalysisData;
  unit: string; // "sqft" or "sqm"
  isFeatured?: boolean;
}

/* â”€â”€ helpers â”€â”€ */
const nf = new Intl.NumberFormat("en-AE");

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "0";
  return nf.format(Math.round(n));
}

function getMarketStatusBadge(status: string): { label: string; color: string } {
  const clean = (status || "").replace(/[^\w\s]/g, "").trim().toLowerCase();
  if (clean.includes("hot")) return { label: status, color: "#F71818" };
  if (clean.includes("warm")) return { label: status, color: "#F8A507" };
  if (clean.includes("cool")) return { label: status, color: "#54B7FF" };
  if (clean.includes("cold")) return { label: status, color: "#6B7280" };
  return { label: status, color: "#F8A507" };
}

export default function BestProjectCard({
  property,
  analysis,
  unit,
  isFeatured = false,
}: BestProjectCardProps) {
  const badge = getMarketStatusBadge(analysis.market_status || "متوسط النشاط");
  const imgBase = process.env.NEXT_PUBLIC_IMG_URL || "";
  const imageUrl = property.images?.[0]
    ? `${imgBase}/${property.images[0]}`
    : "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1600&q=80";

  const sizeDisplay =
    unit === "sqm"
      ? `${formatNumber(property.size_sqm || 0)} sqm`
      : `${formatNumber(property.size_sqft || 0)} sqft`;

  const slug = property.slug;

  const soldByYear = Array.isArray(analysis.sold_price_by_year) ? analysis.sold_price_by_year : [];
  const dealInsight =
    analysis.price_vs_market_label ||
    analysis.liquidity_label ||
    "صفقة قوية";

  // If you have analysis.current_avg_price use it, otherwise listing_price fallback
  const currentAvgPrice =
    (analysis as any).current_avg_price && Number.isFinite((analysis as any).current_avg_price)
      ? (analysis as any).current_avg_price
      : property.listing_price;

  return (
    <article
      className={`relative mx-auto w-full max-w-[620px] overflow-hidden rounded-[16px] bg-white transition-all duration-300 ${
        isFeatured
          ? "border border-[#D8B45A] shadow-[0_22px_55px_rgba(194,163,73,0.24)] ring-1 ring-[#F2E2AF] -translate-y-1"
          : "border border-[#E9E9E9] shadow-[0_10px_30px_rgba(0,0,0,0.06)]"
      }`}
    >
      {isFeatured && (
        <div className="pointer-events-none absolute inset-0 z-10 rounded-[16px] shadow-[inset_0_0_0_1px_rgba(255,244,214,0.95)]" />
      )}
      {/* â”€â”€ IMAGE â”€â”€ */}
      <div className="relative h-[260px] w-full overflow-hidden sm:h-[330px]">
        <Image
          src={imageUrl}
          alt={property.title}
          fill
          className={`object-cover transition-transform duration-500 ${
            isFeatured ? "scale-[1.04]" : "scale-100"
          }`}
          sizes="(max-width: 640px) 100vw, 620px"
          priority={false}
        />

        <div
          className={`absolute inset-0 ${
            isFeatured
              ? "bg-gradient-to-t from-black/78 via-black/30 to-[#C5A542]/10"
              : "bg-gradient-to-t from-black/75 via-black/25 to-transparent"
          }`}
        />

        {/* badge ribbon */}
        <div className="absolute left-0 top-[16px] flex items-center">
          <span
            className="h-[26px] px-[14px] text-[11px] font-semibold leading-[26px] tracking-wide text-white"
            style={{ backgroundColor: badge.color }}
          >
            {badge.label}
          </span>
          <span
            className="h-0 w-0 border-y-[13px] border-l-[13px] border-y-transparent"
            style={{ borderLeftColor: badge.color }}
          />
        </div>

        {/* score */}
        <div className="absolute right-[14px] top-[14px] rounded-[14px] bg-white/95 px-[10px] py-[8px] shadow-sm backdrop-blur">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A8A8A]">
            Ø¯Ø±Ø¬Ø© Ø§Ù„Ù…Ø·Ø§Ø¨Ù‚Ø©
          </p>
          <p className="mt-[2px] text-[22px] font-extrabold leading-[22px] text-[#EA672D]">
            {analysis.match_score}
          </p>
        </div>

        {/* bottom text */}
        <div className="absolute bottom-[14px] left-[16px] right-[16px] text-white">
          <h3
            className="text-[18px] font-bold leading-[22px] sm:text-[22px] sm:leading-[26px]"
            style={{ textShadow: "0 2px 10px rgba(0, 0, 0, 0.6)" }}
          >
            {property.title}
          </h3>

          <div className="mt-[6px] flex flex-wrap items-center gap-x-[10px] gap-y-[6px] text-[12px] text-white/90">
            <span className="rounded-full bg-white/10 px-[10px] py-[4px] backdrop-blur">
              {property.community}
            </span>
            <span className="rounded-full bg-white/10 px-[10px] py-[4px] backdrop-blur">
              {property.property_type}
            </span>
            <span className="rounded-full bg-white/10 px-[10px] py-[4px] backdrop-blur">
              {property.bedrooms} {property.bedrooms === "Studio" ? "" : "Bed"}
            </span>
          </div>
        </div>
      </div>

      {/* â”€â”€ PRICE SECTION (UPDATED: ONE ROW, NO EMPTY SPACE) â”€â”€ */}
      <div className="border-b border-[#F2F2F2] px-[14px] py-[12px] sm:px-[18px]">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A3A3A3]">
          Ù…Ù„Ø®Øµ Ø§Ù„Ø³Ø¹Ø±
        </p>

        <div className="mt-[8px] flex items-start justify-between gap-[14px]">
          <div className="flex min-w-0 items-start gap-[22px] overflow-x-auto pb-[2px] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {soldByYear.map((item) => (
              <div key={item.year} className="min-w-[150px] shrink-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A3A3A3]">
                  Ù…ØªÙˆØ³Ø· Ø§Ù„Ø¨ÙŠØ¹ {item.year}
                </p>
                <p className="mt-[3px] text-[16px] font-extrabold text-[#1B4E83]">
                  AED {formatNumber(item.avg_sold_price)}
                </p>
              </div>
            ))}
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A3A3A3]">
              Ù…ØªÙˆØ³Ø· Ø§Ù„Ø³Ø¹Ø± Ø§Ù„Ø­Ø§Ù„ÙŠ
            </p>
            <p className="mt-[3px] text-[16px] font-extrabold text-[#1B4E83]">
              AED {formatNumber(currentAvgPrice)}
            </p>
          </div>
        </div>
      </div>

      {/* â”€â”€ METRICS â”€â”€ */}
      <div className="px-[14px] py-[14px] sm:px-[18px]">
        <div
          className={`grid grid-cols-3 gap-[10px] rounded-[12px] p-[12px] ${
            isFeatured
              ? "border border-[#EFE2BA] bg-gradient-to-br from-[#FFFDF6] to-[#FFF7E3]"
              : "border border-[#F0F0F0] bg-[#FCFCFC]"
          }`}
        >
          <div>
            <p className="text-[11px] font-semibold text-[#9A9A9A]">Ø§Ù„Ø¹Ø§Ø¦Ø¯ Ø§Ù„Ø¥Ø¬Ù…Ø§Ù„ÙŠ</p>
            <p className="mt-[3px] text-[15px] font-extrabold text-[#111]">
              {Number.isFinite(analysis.gross_yield) ? analysis.gross_yield : 0}%
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold text-[#9A9A9A]">Ù†Ù…Ùˆ Ø±Ø£Ø³ Ø§Ù„Ù…Ø§Ù„</p>
            <p className="mt-[3px] text-[15px] font-extrabold text-[#111]">
              {Number.isFinite(analysis.capital_appreciation)
                ? analysis.capital_appreciation.toFixed(1)
                : "0.0"}
              %
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold text-[#9A9A9A]">Ù…Ø³Ø§Ø­Ø© Ø§Ù„Ø¹Ù‚Ø§Ø±</p>
            <p className="mt-[3px] text-[15px] font-extrabold text-[#111]">{sizeDisplay}</p>
          </div>
        </div>
      </div>

      {/* â”€â”€ DETAILS â”€â”€ */}
      <div className="px-[14px] pb-[14px] sm:px-[18px]">
        <div className="grid gap-[12px] sm:grid-cols-[1fr_280px]">
          {/* transactions + why */}
          <div
            className={`rounded-[12px] p-[14px] ${
              isFeatured
                ? "border border-[#F0E0B4] bg-gradient-to-br from-white to-[#FFF9EA]"
                : "border border-[#ECECEC] bg-white"
            }`}
          >
            <div className="flex items-start justify-between gap-[10px]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A3A3A3]">
                  Ø§Ù„Ù…Ø¹Ø§Ù…Ù„Ø§Øª
                </p>
                <p className="mt-[6px] text-[26px] font-extrabold leading-[28px] text-[#1B4E83]">
                  {analysis.transaction_count}
                </p>
              </div>

              <div className="rounded-[10px] border border-[#F0E6D0] bg-[#FFF8E6] px-[10px] py-[8px] text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#B28B2A]">
                  Ø§Ù„ØµÙÙ‚Ø©
                </p>
                <p className="mt-[2px] text-[12px] font-bold text-[#7A5A11]">
                  {dealInsight}
                </p>
              </div>
            </div>

            <div className="mt-[12px] rounded-[10px] border border-[#F3BCA0] bg-[#FFF9F5] p-[12px]">
              <p className="text-[12px] font-extrabold text-[#EA672D]">Ù„Ù…Ø§Ø°Ø§ Ù‡Ø°Ø§ Ø§Ù„Ù…Ø´Ø±ÙˆØ¹ØŸ</p>
              <p className="mt-[6px] text-[12px] leading-[18px] text-[#555]" dangerouslySetInnerHTML={{__html: analysis.why_this_project}}>
                
              </p>
            </div>
          </div>

          {/* trend */}
          <div
            className={`rounded-[12px] p-[14px] ${
              isFeatured
                ? "border border-[#F0E0B4] bg-gradient-to-br from-white to-[#FFFBEF]"
                : "border border-[#ECECEC] bg-white"
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A3A3A3]">
              Ø§ØªØ¬Ø§Ù‡ Ø§Ù„Ø³Ø¹Ø± <span className="normal-case text-[#C7C7C7]">AED/{unit}</span>
            </p>
            <div className="mt-[10px]">
              <PriceTrendChart data={analysis.price_trend} unit={unit} />
            </div>
          </div>
        </div>
      </div>

      {/* â”€â”€ CTA â”€â”€ */}
      <div className="px-[14px] pb-[18px] sm:px-[18px]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link
            href={`/ar/property-detail/${slug}`}
            target="_blank"
            className={`flex h-[46px] w-full items-center justify-center rounded-[10px] text-[15px] font-semibold text-white transition hover:brightness-95 ${
              isFeatured
                ? "bg-gradient-to-r from-[#B8922F] via-[#C5A542] to-[#D8BC68] shadow-[0_12px_28px_rgba(197,165,66,0.28)]"
                : "bg-[#C5A542] shadow-sm"
            }`}
          >
            تحليل هذه الصفقة <span className="ml-[8px]">â†’</span>
          </Link>

          <CreateAlertPopup
            buttonClassName="relative z-10 flex h-[46px] w-full items-center justify-center overflow-hidden rounded-[10px] border border-[#D9C27A] bg-white px-4 text-[15px] font-semibold text-[#A37E1F] shadow-sm transition hover:bg-[#FFF8E6]"
            communityName={property.community}
          />
        </div>
      </div>
    </article>
  );
}
