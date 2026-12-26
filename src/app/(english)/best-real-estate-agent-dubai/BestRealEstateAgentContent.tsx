"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Landmark,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import EnButtonCta from "@/en_components/inquiry/popups/ButtonCta";
import ArButtonCta from "@/ar_components/inquiry/popups/ButtonCta";
import EnFAQ from "@/en_components/ui/faqs";
import ArFAQ from "@/ar_components/ui/faqs";
import type { IFaq } from "@/types/common";
import type {
  BestRealEstateAgentFeedbackItem,
  BestRealEstateAgentPageData,
  BestRealEstateAgentSelectorItem,
  BestRealEstateAgentStatItem,
  BestRealEstateAgentStep,
} from "@/types/bestRealEstateAgent";
import {
  decodeHtmlContentEntities,
  stripHtmlToText,
} from "@/utils/htmlEntities";

type BestRealEstateAgentContentProps = {
  pageData: BestRealEstateAgentPageData | null;
  faqData: IFaq[];
  locale?: "en" | "ar";
};

const statIcons = [ShieldCheck, TrendingUp, Building2, Landmark];

const rawValueOrNA = (value?: string | null) => {
  if (typeof value !== "string") {
    return "N/A";
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "N/A";
};

const valueOrNA = (value?: string | null) => {
  const normalized = rawValueOrNA(value);

  if (normalized === "N/A") {
    return "N/A";
  }

  return stripHtmlToText(normalized) || "N/A";
};

const htmlOrNA = (value?: string | null) => {
  const normalized = rawValueOrNA(value);

  if (normalized === "N/A") {
    return "N/A";
  }

  return decodeHtmlContentEntities(normalized);
};

const listOrNA = (items?: Array<string | null> | null) => {
  if (!Array.isArray(items) || items.length === 0) {
    return ["N/A"];
  }

  const normalized = items
    .map((item) => valueOrNA(item))
    .filter((item) => item.length > 0);

  return normalized.length > 0 ? normalized : ["N/A"];
};

const buildRemoteImage = (imageName?: string | null) => {
  const normalized = valueOrNA(imageName);

  if (normalized === "N/A" || !process.env.NEXT_PUBLIC_IMG_URL) {
    return null;
  }

  return `${process.env.NEXT_PUBLIC_IMG_URL}/${normalized}`;
};

const getStatValue = (item?: BestRealEstateAgentStatItem | null) =>
  valueOrNA(item?.value ?? item?.title);

const getStatLabel = (item?: BestRealEstateAgentStatItem | null) =>
  htmlOrNA(item?.label ?? item?.description);

const getFeedbackTitle = (item?: BestRealEstateAgentFeedbackItem | null) =>
  valueOrNA(item?.name ?? item?.title);

const getFeedbackRole = (item?: BestRealEstateAgentFeedbackItem | null) =>
  valueOrNA(item?.role);

const getFeedbackQuote = (item?: BestRealEstateAgentFeedbackItem | null) =>
  htmlOrNA(item?.feedback ?? item?.quote ?? item?.description);

const normalizeStats = (items?: BestRealEstateAgentStatItem[] | null) => {
  if (!Array.isArray(items) || items.length === 0) {
    return [{ value: "N/A", label: "N/A" }];
  }

  return items;
};

const normalizeSteps = (steps?: BestRealEstateAgentStep[] | null) => {
  if (!Array.isArray(steps) || steps.length === 0) {
    return [{ title: "N/A", description: "N/A" }];
  }

  return steps;
};

const normalizeSelectorItems = (
  items?: BestRealEstateAgentSelectorItem[] | null,
) => {
  if (!Array.isArray(items) || items.length === 0) {
    return [
      {
        property_type: "N/A",
        title: "N/A",
        description: "N/A",
        highlight_points: ["N/A"],
      },
    ];
  }

  return items;
};

const normalizeFeedbackItems = (
  items?: BestRealEstateAgentFeedbackItem[] | null,
) => {
  if (!Array.isArray(items) || items.length === 0) {
    return [{ name: "N/A", role: "N/A", quote: "N/A" }];
  }

  return items;
};

function SectionLabel({ text }: { text: string }) {
  return (
    <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-primary">
      {text}
    </div>
  );
}

function TextSection({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title?: string | null;
  description?: string | null;
}) {
  const normalizedDescription = htmlOrNA(description);

  return (
    <section className="custom-container px-4 py-8 md:py-12">
      <div className="grid gap-8 rounded-[32px] border border-slate-200 bg-white p-6 md:grid-cols-[0.9fr_1.1fr] md:p-10 lg:p-14">
        <div className="space-y-5">
          <SectionLabel text={eyebrow} />
          <h2 className="font-figtree text-[32px] font-bold leading-[1.1] text-slate-900 md:text-[40px]">
            {valueOrNA(title)}
          </h2>
          <div className="h-px w-full bg-gradient-to-r from-secondary via-primary to-transparent" />
        </div>
        <div
          className="rich-editor-content  text-[15px] leading-7 text-slate-600 md:text-[16px]"
          dangerouslySetInnerHTML={{ __html: normalizedDescription }}
        />
      </div>
    </section>
  );
}

export default function BestRealEstateAgentContent({
  pageData,
  faqData,
  locale = "en",
}: BestRealEstateAgentContentProps) {
  const isArabic = locale === "ar";
  const ButtonCta = isArabic ? ArButtonCta : EnButtonCta;
  const FAQ = isArabic ? ArFAQ : EnFAQ;
  const propertyHref = isArabic ? "/ar/properties" : "/properties";
  const communitiesHref = isArabic
    ? "/ar/uae/dubai/communities"
    : "/uae/dubai/communities";
  const SelectorChevron = isArabic ? ChevronLeft : ChevronRight;
  const propertyDetailsRef = useRef<HTMLDivElement | null>(null);
  const selectorItems = useMemo(
    () => normalizeSelectorItems(pageData?.interactive_selector?.items),
    [pageData?.interactive_selector?.items],
  );
  const [activeType, setActiveType] = useState(
    valueOrNA(selectorItems[0]?.property_type),
  );

  const currentPropertyType =
    selectorItems.find(
      (item) => valueOrNA(item.property_type) === activeType,
    ) ?? selectorItems[0];

  const heroImage = buildRemoteImage(pageData?.hero?.image_name);
  const heroTitle = valueOrNA(pageData?.hero?.title);
  const heroDescription = htmlOrNA(pageData?.hero?.description);
  const heroTopTitle = valueOrNA(pageData?.hero?.top_title);
  const heroTopDescription = valueOrNA(pageData?.hero?.top_description);
  const heroHighlights = listOrNA(pageData?.hero?.highlight_lines);
  const stats = normalizeStats(pageData?.stats_section?.items);
  const processHighlights = listOrNA(pageData?.guided_process?.highlight_lines);
  const processSteps = normalizeSteps(pageData?.guided_process?.steps);
  const whyChooseHighlights = listOrNA(
    pageData?.why_choose_apil?.highlight_points,
  );
  const feedbackItems = normalizeFeedbackItems(
    pageData?.why_choose_apil?.feedback_items,
  );
  const labels = isArabic
    ? {
        sectionLabel: "استشارات دبي العقارية",
        contactAgent: "تواصل مع وكيل",
        browseListings: "تصفح العقارات",
        section01: "إرشاد خبير",
        section02: "خبراء عقاريون موثوقون",
        section03: "خبرة في العقارات",
        section04: "دعم عقاري احترافي",
        guidedProcess: "رحلة الشراء",
        interactiveSelector: "اختيار تفاعلي",
        talkToApil: "تحدث مع APIL",
        exploreProperties: "استكشف العقارات",
        recommendedFor: "موصى به لـ",
        buyers: "المشترين",
        whyChooseApil: "لماذا APIL",
        connect: "تواصل معنا",
        contactAgentCta: "تواصل مع الوكيل",
        exploreCommunities: "استكشف المجتمعات",
        heroFormTitle: "تحدث مع خبير عقاري في دبي",
        heroSource: "أفضل وكيل عقاري في دبي - القسم الرئيسي",
        selectorFormTitlePrefix: "احصل على استشارة متخصصة لخيارات",
        selectorSourcePrefix: "أفضل وكيل عقاري -",
        finalFormTitle: "تحدث مع فريق مبيعات APIL",
        finalSource: "أفضل وكيل عقاري - دعوة للتواصل",
      }
    : {
        sectionLabel: "Dubai Property Advisory",
        contactAgent: "Contact An Agent",
        browseListings: "Browse Listings",
        section01: "Expert Guidance",
        section02: "Trusted Property Experts",
        section03: "Real Estate Expertise",
        section04: "Professional Property Support",
        guidedProcess: "Guided Process",
        interactiveSelector: "Interactive Selector",
        talkToApil: "Talk To APIL",
        exploreProperties: "Explore Properties",
        recommendedFor: "Recommended for",
        buyers: "buyers",
        whyChooseApil: "Why Choose APIL",
        connect: "Connect",
        contactAgentCta: "Contact Agent",
        exploreCommunities: "Explore Communities",
        heroFormTitle: "Speak with a Dubai property expert",
        heroSource: "Best Real Estate Agent in Dubai Hero",
        selectorFormTitlePrefix: "Get expert advice for",
        selectorSourcePrefix: "Best Real Estate Agent -",
        finalFormTitle: "Speak with the APIL sales team",
        finalSource: "Best Real Estate Agent CTA",
      };

  const handlePropertyTypeSelect = (key: string) => {
    setActiveType(key);

    window.requestAnimationFrame(() => {
      propertyDetailsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  return (
    <main className="bg-[#F6F9FC] pb-10">
      <section className="relative overflow-hidden bg-secondary text-white">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(11,25,44,0.94)_0%,rgba(17,53,100,0.86)_52%,rgba(17,53,100,0.64)_100%)]" />
          <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        </div>

        <div className="custom-container relative px-4 py-14 md:py-20 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-7">
              <SectionLabel text={labels.sectionLabel} />
              <div className="max-w-4xl space-y-5">
                <h1 className="font-figtree text-[38px] font-bold leading-[1.02] text-white md:text-[56px] lg:text-[68px]">
                  {heroTitle}
                </h1>
                <div
                  className="rich-editor-content editor-text max-w-3xl text-[17px] leading-8 !text-white"
                  dangerouslySetInnerHTML={{ __html: heroDescription }}
                />
              </div>

              <div className="flex flex-wrap gap-4">
                <ButtonCta
                  btn_text={labels.contactAgent}
                  btn_class="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-secondary"
                  form_title={labels.heroFormTitle}
                  source={labels.heroSource}
                />
                <Link
                  href={propertyHref}
                  className="inline-flex items-center justify-center rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                >
                  {labels.browseListings}
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {heroHighlights.map((item, index) => (
                  <div
                    key={`hero-highlight-${index}`}
                    className="rounded-2xl border border-white/12 bg-white/10 p-4 text-sm leading-6 text-white/85"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -left-6 top-10 hidden h-24 w-24 rounded-[28px] border border-white/20 bg-white/10 lg:block" />
              <div className="relative overflow-hidden rounded-[32px] border border-white/15 bg-white/10 p-4">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-white/10">
                  {heroImage ? (
                    <Image
                      src={heroImage}
                      alt={valueOrNA(pageData?.hero?.img_alt)}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 38vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-lg font-semibold text-white/70">
                      N/A
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09172B] via-transparent to-transparent" />
                </div>

                <div className="absolute inset-x-8 bottom-8 rounded-[24px] border border-white/10 bg-secondary/80 p-5">
                  <div className="flex items-center gap-2 text-primary">
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                  </div>
                  <p className="mt-3 text-lg font-semibold leading-7 text-white">
                    {heroTopTitle}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-white/75">
                    {heroTopDescription}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TextSection
        eyebrow={labels.section01}
        title={pageData?.section_1?.title}
        description={pageData?.section_1?.description}
      />

      <section className="custom-container px-4 py-8 md:py-10">
        <div className="overflow-hidden rounded-[32px] border border-secondary/10 bg-secondary text-white">
          <div className="grid gap-px bg-white/10 md:grid-cols-2 xl:grid-cols-4">
            {stats.map((item, index) => {
              const Icon = statIcons[index % statIcons.length];

              return (
                <div
                  key={`stat-${index}`}
                  className="relative overflow-hidden bg-secondary px-6 py-8 md:px-8"
                >
                  <div className="absolute right-0 top-0 h-20 w-20 rounded-full bg-primary/10 blur-2xl" />
                  <div className="relative flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-primary">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-primary/60 to-transparent" />
                  </div>
                  <div className="relative mt-8 text-[42px] font-bold leading-none text-white md:text-[48px]">
                    {getStatValue(item)}
                  </div>
                  <div
                    className="rich-editor-content editor-text  relative mt-3 max-w-[220px] !text-white text-sm leading-6"
                    dangerouslySetInnerHTML={{ __html: getStatLabel(item) }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <TextSection
        eyebrow={labels.section02}
        title={pageData?.section_2?.title}
        description={pageData?.section_2?.description}
      />

      <section className="custom-container px-4 py-8 md:py-12">
        <div className="overflow-hidden rounded-[32px] bg-secondary text-white">
          <div className="grid gap-0 lg:grid-cols-[1fr_1.05fr]">
            <div className="space-y-6 p-8 md:p-10 lg:p-14">
              <SectionLabel text={labels.guidedProcess} />
              <h2 className="font-figtree text-[32px] font-bold leading-tight md:text-[42px]">
                {valueOrNA(pageData?.guided_process?.title)}
              </h2>
              <div
                className="rich-editor-content editor-text  !text-white text-[15px] leading-7 md:text-[16px]"
                dangerouslySetInnerHTML={{
                  __html: htmlOrNA(pageData?.guided_process?.description),
                }}
              />
              <div className="space-y-4">
                {processHighlights.map((point, index) => (
                  <div
                    key={`process-highlight-${index}`}
                    className="flex items-start gap-3"
                  >
                    <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
                      <Check className="h-4 w-4" />
                    </div>
                    <p className="text-sm leading-6 text-white/85">{point}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-px bg-white/10 sm:grid-cols-2">
              {processSteps.map((card, index) => (
                <div
                  key={`process-step-${index}`}
                  className="bg-secondary p-6 md:p-8"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-primary">
                    <span className="text-lg font-semibold">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-[22px] font-semibold leading-8">
                    {valueOrNA(card?.title)}
                  </h3>
                  <div
                    className="rich-editor-content editor-text  mt-3 !text-white text-sm leading-6"
                    dangerouslySetInnerHTML={{
                      __html: htmlOrNA(card?.description),
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="custom-container px-4 py-8 md:py-12">
        <div className="rounded-[32px] border border-slate-200 bg-gradient-to-br from-[#F9FCFF] via-white to-[#EEF6FF] p-6 md:p-10 lg:p-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl space-y-4">
              <SectionLabel text={labels.interactiveSelector} />
              <h2 className="font-figtree text-[32px] font-bold leading-tight text-slate-900 md:text-[42px]">
                {valueOrNA(pageData?.interactive_selector?.title)}
              </h2>
              <div
                className="rich-editor-content  text-[15px] leading-7 text-slate-600 md:text-[16px]"
                dangerouslySetInnerHTML={{
                  __html: htmlOrNA(pageData?.interactive_selector?.description),
                }}
              />
            </div>
            <div className="grid w-full gap-3 sm:grid-cols-2 lg:max-w-[460px]">
              {selectorItems.map((item, index) => {
                const itemKey = valueOrNA(item.property_type);
                const isActive =
                  itemKey === valueOrNA(currentPropertyType?.property_type);

                return (
                  <button
                    key={`${itemKey}-${index}`}
                    type="button"
                    onClick={() => handlePropertyTypeSelect(itemKey)}
                    className={`rounded-[22px] border px-5 py-4 transition ${
                      isActive
                        ? "border-secondary bg-secondary text-white"
                        : "border-slate-200 bg-white text-secondary hover:border-primary/50"
                    } ${isArabic ? "text-right" : "text-left"}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-semibold">{itemKey}</span>
                      <SelectorChevron
                        className={`h-4 w-4 ${isActive ? "text-primary" : "text-secondary"}`}
                      />
                    </div>
                    <p
                      className={`mt-2 text-sm leading-6 ${
                        isActive ? "text-white/78" : "text-slate-500"
                      }`}
                    >
                      {valueOrNA(item.title)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            ref={propertyDetailsRef}
            className="mt-8 scroll-mt-28 grid gap-6 rounded-[28px] border border-slate-200 bg-white p-6 md:p-8 lg:grid-cols-[1.2fr_0.8fr]"
          >
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                <Sparkles className="h-4 w-4" />
                {valueOrNA(currentPropertyType?.property_type)}
              </div>
              <h3 className="font-figtree text-[28px] font-bold leading-tight text-slate-900">
                {valueOrNA(currentPropertyType?.title)}
              </h3>
              <div
                className="rich-editor-content editor-text  text-[15px] leading-7 text-slate-600 md:text-[16px]"
                dangerouslySetInnerHTML={{
                  __html: htmlOrNA(currentPropertyType?.description),
                }}
              />
              <div className="flex flex-wrap gap-3">
                <ButtonCta
                  btn_text={labels.talkToApil}
                  btn_class="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-secondary"
                  form_title={`${labels.selectorFormTitlePrefix} ${valueOrNA(
                    currentPropertyType?.property_type,
                  )}`}
                  source={`${labels.selectorSourcePrefix} ${valueOrNA(
                    currentPropertyType?.property_type,
                  )}`}
                />
                <Link
                  href={propertyHref}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-secondary transition hover:border-primary/40 hover:bg-primary/5"
                >
                  {labels.exploreProperties}
                </Link>
              </div>
            </div>

            <div className="rounded-[24px] bg-secondary p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-white/55">
                    {labels.recommendedFor}
                  </p>
                  <p className="text-lg font-semibold">
                    {valueOrNA(currentPropertyType?.property_type)}{" "}
                    {labels.buyers}
                  </p>
                </div>
              </div>
              <div className="mt-6 space-y-4">
                {listOrNA(currentPropertyType?.highlight_points).map(
                  (item, index) => (
                    <div
                      key={`selector-point-${index}`}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                    >
                      <div className="mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
                      <p className="text-sm leading-6 text-white/78">{item}</p>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <TextSection
        eyebrow={labels.section03}
        title={pageData?.section_3?.title}
        description={pageData?.section_3?.description}
      />

      <section className="custom-container px-4 py-8 md:py-12">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[32px] bg-secondary p-8 text-white md:p-10">
            <SectionLabel text={labels.whyChooseApil} />
            <h2 className="mt-5 font-figtree text-[32px] font-bold leading-tight md:text-[40px]">
              {valueOrNA(pageData?.why_choose_apil?.title)}
            </h2>
            <div
              className="rich-editor-content editor-text  mt-5 !text-white text-[15px] leading-7 md:text-[16px]"
              dangerouslySetInnerHTML={{
                __html: htmlOrNA(pageData?.why_choose_apil?.description),
              }}
            />
            <div className="mt-8 space-y-4">
              {whyChooseHighlights.map((item, index) => (
                <div
                  key={`why-choose-${index}`}
                  className="flex items-start gap-3"
                >
                  <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
                    <Check className="h-4 w-4" />
                  </div>
                  <p className="text-sm leading-6 text-white/82">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-[32px] border border-slate-200 bg-white p-7 md:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <MessageSquareQuote className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                    {valueOrNA(pageData?.why_choose_apil?.feedback_title)}
                  </p>
                  <p className="text-lg font-semibold text-slate-900">
                    {getFeedbackTitle(feedbackItems[0])}
                  </p>
                </div>
              </div>
              <div
                className="rich-editor-content editor-text  mt-6 text-[17px] leading-8 text-slate-600"
                dangerouslySetInnerHTML={{
                  __html: getFeedbackQuote(feedbackItems[0]),
                }}
              />
              
            </div>

            <div className="grid gap-5">
              {feedbackItems.slice(1).map((item, index) => (
                <div
                  key={`feedback-${index}`}
                  className="rounded-[28px] border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
                      <MessageSquareQuote className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-slate-900">
                        {getFeedbackTitle(item)}
                      </p>
                      <p className="text-sm text-slate-500">
                        {getFeedbackRole(item)}
                      </p>
                    </div>
                  </div>
                  <div
                    className="rich-editor-content editor-text  mt-5 text-sm leading-7 text-slate-600"
                    dangerouslySetInnerHTML={{ __html: getFeedbackQuote(item) }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TextSection
        eyebrow={labels.section04}
        title={pageData?.section_4?.title}
        description={pageData?.section_4?.description}
      />

      <section className="custom-container px-4 py-8 md:py-12">
        <div className="relative overflow-hidden rounded-[34px] bg-secondary p-8 text-white md:p-12 lg:p-14">
          <div className="absolute -right-8 top-0 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="max-w-3xl space-y-4">
              <SectionLabel text={labels.connect} />
              <h2 className="font-figtree text-[34px] font-bold leading-tight md:text-[46px]">
                {valueOrNA(pageData?.section_5?.title)}
              </h2>
              <div
                className="rich-editor-content editor-text  !text-white text-[15px] leading-7 md:text-[17px]"
                dangerouslySetInnerHTML={{
                  __html: htmlOrNA(pageData?.section_5?.description),
                }}
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <ButtonCta
                btn_text={labels.contactAgentCta}
                btn_class="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-secondary"
                form_title={labels.finalFormTitle}
                source={labels.finalSource}
              />
              <Link
                href={communitiesHref}
                className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                {labels.exploreCommunities}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="custom-container px-4 pt-4">
        <FAQ
          faqDataList={faqData}
          schemaId={`${
            isArabic
              ? process.env.NEXT_PUBLIC_AR_BASE_URL ||
                "https://www.apilproperties.com/ar"
              : "https://www.apilproperties.com"
          }/best-real-estate-agent-dubai#faq`}
        />
      </section>
    </main>
  );
}
