import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CalendarDays,
  CircleCheck,
  KeyRound,
  Percent,
  TriangleAlert,
  WalletCards,
} from "lucide-react";
import { sanitizeSchemaText } from "@/utils/structured-data/schemaText";
import { toAbsoluteImageUrl } from "@/utils/structured-data/schemaUrls";

export interface ProjectOfferLabel {
  text?: string | null;
  image?: string | null;
  image_alt?: string | null;
}

export interface ProjectOfferDetailItem {
  image?: string | null;
  title?: string | null;
  value?: string | null;
  image_alt?: string | null;
}

export interface ProjectOfferFeatureItem {
  text?: string | null;
}

export interface ProjectOfferCard {
  title?: string | null;
  description?: string | null;
  labels?: ProjectOfferLabel[] | null;
  detail_items?: ProjectOfferDetailItem[] | null;
  feature_items?: ProjectOfferFeatureItem[] | null;
  button?: {
    name?: string | null;
    redirection_link?: string | null;
  } | null;
}

export interface ProjectOffersData {
  heading?: string | null;
  description?: string | null;
  cards?: ProjectOfferCard[] | null;
  bottom_note?: {
    description?: string | null;
  } | null;
}

interface ProjectOffersSectionProps {
  offers?: ProjectOffersData | null;
  locale?: "en" | "ar";
}

function cleanText(value?: string | null) {
  return sanitizeSchemaText(value);
}

function hasText(value?: string | null) {
  return Boolean(cleanText(value));
}

function hasCardContent(card?: ProjectOfferCard | null) {
  if (!card) return false;

  return Boolean(
    hasText(card.title) ||
      hasText(card.description) ||
      hasText(card.button?.name) ||
      card.labels?.some((label) => hasText(label.text) || hasText(label.image)) ||
      card.detail_items?.some(
        (item) =>
          hasText(item.title) || hasText(item.value) || hasText(item.image),
      ) ||
      card.feature_items?.some((item) => hasText(item.text)),
  );
}

function OfferLabelIcon({ cardIndex }: { cardIndex: number }) {
  if (cardIndex === 0) return <BadgePercent aria-hidden="true" />;
  if (cardIndex === 1) return <BriefcaseBusiness aria-hidden="true" />;
  return <CalendarClock aria-hidden="true" />;
}

function DetailIcon({
  cardIndex,
  itemIndex,
}: {
  cardIndex: number;
  itemIndex: number;
}) {
  if (cardIndex === 1) {
    if (itemIndex === 0) return <Percent aria-hidden="true" />;
    if (itemIndex === 1) return <CalendarDays aria-hidden="true" />;
    return <Building2 aria-hidden="true" />;
  }

  if (cardIndex === 2) {
    if (itemIndex === 0) return <WalletCards aria-hidden="true" />;
    if (itemIndex === 1) return <Building2 aria-hidden="true" />;
    return <KeyRound aria-hidden="true" />;
  }

  return null;
}

export default function ProjectOffersSection({
  offers,
  locale = "en",
}: ProjectOffersSectionProps) {
  const cards = (offers?.cards || []).filter(hasCardContent);

  if (!cards.length) return null;

  const isArabic = locale === "ar";
  const heading = cleanText(offers?.heading);
  const description = cleanText(offers?.description);
  const bottomNote = cleanText(offers?.bottom_note?.description);

  return (
    <section
      id="project-offers"
      dir={isArabic ? "rtl" : "ltr"}
      className="mx-auto w-full max-w-7xl px-4 pt-7 md:px-8 md:pt-9"
    >
      <div
        className="relative overflow-hidden rounded-2xl border border-[#E2E6EE] px-4 py-6 shadow-[0_12px_34px_rgba(13,24,60,0.07)] sm:px-5 md:px-6 md:py-7"
        style={{
          background:
            "linear-gradient(180deg, #FBFCFF 0%, #FFFFFF 58%, #F8FAFD 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0D183C] via-[#D9BF72] to-[#0D183C]"
        />

        {(heading || description) && (
          <header className="mx-auto mb-5 max-w-4xl text-center md:mb-6">
            {heading ? (
              <h2 className="text-2xl font-extrabold tracking-[-0.025em] text-[#0D183C] sm:text-[28px] md:text-[30px] md:leading-tight">
                {heading}
              </h2>
            ) : null}
            {description ? (
              <p className="mx-auto mt-2 max-w-3xl text-sm leading-6 text-[#667085] sm:text-[15px]">
                {description}
              </p>
            ) : null}
          </header>
        )}

        <div className="grid gap-4 lg:grid-cols-3">
          {cards.map((card, cardIndex) => {
            const isDiscountCard = cardIndex === 0;
            const labels = (card.labels || []).filter(
              (label) => hasText(label.text) || hasText(label.image),
            );
            const details = (card.detail_items || []).filter(
              (item) =>
                hasText(item.title) || hasText(item.value) || hasText(item.image),
            );
            const features = (card.feature_items || []).filter((item) =>
              hasText(item.text),
            );
            const buttonName = cleanText(card.button?.name);
            const buttonLink = cleanText(card.button?.redirection_link);

            return (
              <article
                key={`${cleanText(card.title) || "offer"}-${cardIndex}`}
                className="flex min-h-full flex-col rounded-xl border border-[#E0E5EE] bg-white p-4 shadow-[0_8px_22px_rgba(13,24,60,0.07)] transition duration-200 hover:-translate-y-0.5 hover:border-[#D9BF72] hover:shadow-[0_12px_28px_rgba(13,24,60,0.11)]"
              >
                {labels.length ? (
                  <div className="mb-4 flex min-h-7 flex-wrap items-start justify-between gap-2">
                    {labels.map((label, labelIndex) => {
                      const labelImage = label.image
                        ? toAbsoluteImageUrl(label.image)
                        : "";

                      return (
                        <span
                          key={`${cleanText(label.text) || "label"}-${labelIndex}`}
                          className={`inline-flex max-w-[72%] items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-extrabold uppercase leading-3 tracking-[0.04em] sm:text-[10px] ${
                            labelIndex === 0
                              ? "bg-[#0D183C] text-white"
                              : "border border-[#E6D7A5] bg-[#F7F4EA] text-[#80671C]"
                          }`}
                        >
                          {labelIndex === 0 ? (
                            labelImage ? (
                              <Image
                                src={labelImage}
                                alt={cleanText(label.image_alt)}
                                width={13}
                                height={13}
                                className="h-3.5 w-3.5 object-contain"
                              />
                            ) : (
                              <span className="h-3.5 w-3.5 shrink-0 [&>svg]:h-full [&>svg]:w-full">
                                <OfferLabelIcon cardIndex={cardIndex} />
                              </span>
                            )
                          ) : null}
                          {cleanText(label.text)}
                        </span>
                      );
                    })}
                  </div>
                ) : null}

                <div className="mb-4 text-center">
                  {hasText(card.title) ? (
                    <h3 className="text-xl font-extrabold text-[#0D183C] sm:text-[22px]">
                      {cleanText(card.title)}
                    </h3>
                  ) : null}
                  {hasText(card.description) ? (
                    <p className="mt-1 min-h-5 text-[13px] leading-5 text-[#667085]">
                      {cleanText(card.description)}
                    </p>
                  ) : null}
                </div>

                {details.length ? (
                  <div
                    className="mb-3.5 grid overflow-hidden rounded-lg border border-[#E7E1CF] bg-[#FBF9F2]"
                    style={{
                      gridTemplateColumns: `repeat(${details.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {details.map((item, itemIndex) => {
                      const itemImage = item.image
                        ? toAbsoluteImageUrl(item.image)
                        : "";
                      const showFallbackIcon = !isDiscountCard && !itemImage;

                      return (
                        <div
                          key={`${cleanText(item.title) || "detail"}-${itemIndex}`}
                          className={`flex min-h-[74px] flex-col items-center justify-center px-2 py-2.5 text-center ${
                            itemIndex > 0
                              ? isArabic
                                ? "border-r border-gray-100"
                                : "border-l border-gray-100"
                              : ""
                          }`}
                        >
                          {itemImage ? (
                            <Image
                              src={itemImage}
                              alt={cleanText(item.image_alt)}
                              width={24}
                              height={24}
                              className="mb-1.5 h-6 w-6 object-contain"
                            />
                          ) : showFallbackIcon ? (
                            <span className="mb-1 h-5 w-5 text-[#A8872D] [&>svg]:h-full [&>svg]:w-full [&>svg]:stroke-[1.8]">
                              <DetailIcon
                                cardIndex={cardIndex}
                                itemIndex={itemIndex}
                              />
                            </span>
                          ) : null}

                          {hasText(item.title) ? (
                            <span
                              className={`leading-4 ${
                                cardIndex === 2
                                  ? "text-sm font-extrabold text-[#0D183C] sm:text-[15px]"
                                  : "text-[10px] font-medium text-[#667085]"
                              }`}
                            >
                              {cleanText(item.title)}
                            </span>
                          ) : null}
                          {hasText(item.value) ? (
                            <strong
                              className={`mt-0.5 leading-5 ${
                                cardIndex === 2
                                  ? "text-[10px] font-medium text-[#667085]"
                                  : isDiscountCard && itemIndex === 0
                                    ? "text-sm font-semibold text-[#98A2B3] line-through sm:text-[15px]"
                                    : isDiscountCard && itemIndex === 1
                                      ? "text-sm text-[#A8872D] sm:text-[15px]"
                                      : "text-sm text-[#0D183C] sm:text-[15px]"
                              }`}
                            >
                              {cleanText(item.value)}
                            </strong>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                {features.length ? (
                  <div className="mb-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[10px] font-medium text-[#52606D]">
                    {features.map((feature, featureIndex) => (
                      <span
                        key={`${cleanText(feature.text)}-${featureIndex}`}
                        className="inline-flex items-center gap-1"
                      >
                        <CircleCheck
                          aria-hidden="true"
                          className="h-3.5 w-3.5 fill-[#F7F4EA] text-[#C2A349]"
                        />
                        {cleanText(feature.text)}
                      </span>
                    ))}
                  </div>
                ) : null}

                {buttonName && buttonLink ? (
                  <a
                    href={buttonLink}
                    className="mt-auto inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0D183C] px-4 py-2.5 text-[13px] font-bold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#162966] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9BF72] focus-visible:ring-offset-2"
                  >
                    {buttonName}
                    {isArabic ? (
                      <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    ) : (
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    )}
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>

        {bottomNote ? (
          <div className="mx-auto mt-4 flex max-w-5xl items-start justify-center gap-2 rounded-lg border border-[#E8DDB9] bg-[#F7F4EA] px-4 py-2 text-center text-[11px] leading-5 text-[#665621] sm:items-center sm:text-xs">
            <TriangleAlert
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-[#C2A349] sm:mt-0"
            />
            <span>{bottomNote}</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
