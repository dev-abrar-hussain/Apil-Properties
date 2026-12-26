import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Home,
  HousePlus,
  Megaphone,
  Settings,
  ShieldCheck,
  UserCheck,
  Wrench,
} from "lucide-react";
import type {
  ServiceCategoryIcon,
  ServiceDetailPageData,
} from "@/data/services";
import { ChartsSection } from "@/components/charts";
import ServiceConsultationForm from "./ServiceConsultationForm";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountryQuestionsPreviewSection from "../questions/CountryQuestionsPreviewSection";
import PropertyCard from "@/en_components/PropertyCard";
import type { IQuestion } from "@/types/questions";
import { ServiceSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  safeSchemaDescription,
  safeSchemaName,
  toAbsoluteImageUrl,
  toAbsoluteUrl,
} from "@/utils/structured-data";
import {
  decodeHtmlContentEntities,
  decodeHtmlEntities,
} from "@/utils/htmlEntities";
import {
  appendServiceLocationOnce,
  removeTrailingServiceLocation,
} from "@/utils/serviceLocationText";

interface ServiceDetailPageTemplateProps {
  page: ServiceDetailPageData;
  baseUrl?: string;
}

const heroStats = [
  { label: "Reviews", value: "4.9/5", icon: BadgeCheck },
  { label: "Expert Support", value: "24/7", icon: ShieldCheck },
  { label: "Years of Experience", value: "15+", icon: BarChart3 },
  { label: "Response Time", value: "30 Min", icon: UserCheck },
] satisfies Array<{ label: string; value: string; icon: LucideIcon }>;

const serviceStats = [
  { label: "Assets Under Management", value: "AED 500M+", icon: Home },
  { label: "Occupancy Rate Achieved", value: "98%", icon: BadgeCheck },
  { label: "Maintenance & Support", value: "24/7", icon: Wrench },
  { label: "Average Tenant Placement", value: "30 Days", icon: UserCheck },
] satisfies Array<{ label: string; value: string; icon: LucideIcon }>;

const chooseUs = [
  {
    title: "Dedicated Service Advisors",
    description: "Experienced team handling your service request with care.",
    icon: UserCheck,
  },
  {
    title: "Clear Process",
    description: "Structured guidance and updates at every important step.",
    icon: ClipboardCheck,
  },
  {
    title: "Local Market Knowledge",
    description: "Dubai and UAE real estate insight for better decisions.",
    icon: BarChart3,
  },
  {
    title: "Full Transparency",
    description: "Simple communication, practical advice and clear next steps.",
    icon: BadgeCheck,
  },
  {
    title: "Documentation Support",
    description: "Help with required paperwork and service coordination.",
    icon: FileCheck2,
  },
  {
    title: "Reliable Follow-Up",
    description: "Responsive team support before, during and after service.",
    icon: ShieldCheck,
  },
] satisfies Array<{ title: string; description: string; icon: LucideIcon }>;

const processIcons = [
  Home,
  Megaphone,
  UserCheck,
  FileCheck2,
  Settings,
  BarChart3,
];

function getSectionText(value?: string) {
  return decodeHtmlContentEntities(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function withTrailingSlash(url: string) {
  if (!url) return url;
  const [withoutHash, hash = ""] = url.split("#");
  const [withoutQuery, query = ""] = withoutHash.split("?");
  const cleanPath =
    withoutQuery !== "/" && withoutQuery !== "/ar" && withoutQuery.endsWith("/")
      ? withoutQuery.replace(/\/+$/, "")
      : withoutQuery;
  return `${cleanPath}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
}

function getVideoUrl(videoId?: string) {
  if (!videoId) return undefined;
  if (/^[a-z][a-z\d+\-.]*:\/\//i.test(videoId)) return toAbsoluteUrl(videoId);

  return undefined;
}

function getYouTubeId(value?: string) {
  if (!value) return undefined;

  const cleanValue = value.trim();
  const directIdMatch = cleanValue.match(/^[A-Za-z0-9_-]{8,}$/);

  if (directIdMatch && !cleanValue.includes("/") && !cleanValue.includes(".")) {
    return cleanValue;
  }

  const urlMatch = cleanValue.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]+)/i,
  );

  return urlMatch?.[1];
}

function getServiceVideoSource(videoId?: string) {
  if (!videoId) return undefined;

  const cleanValue = videoId.trim();
  const youtubeId = getYouTubeId(cleanValue);

  if (youtubeId) {
    return {
      kind: "youtube" as const,
      embedUrl: `https://www.youtube.com/embed/${youtubeId}`,
      contentUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
      thumbnailUrl: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
    };
  }

  const isVideoFile = /\.(mp4|webm|ogg)(?:\?.*)?$/i.test(cleanValue);

  if (isVideoFile) {
    const contentUrl = /^[a-z][a-z\d+\-.]*:\/\//i.test(cleanValue)
      ? cleanValue
      : toAbsoluteImageUrl(cleanValue);

    return {
      kind: "file" as const,
      embedUrl: contentUrl,
      contentUrl,
      thumbnailUrl: undefined,
    };
  }

  return undefined;
}

function getAreaServed(page: ServiceDetailPageData) {
  const countryName =
    page.countrySlug === "uae"
      ? "United Arab Emirates"
      : decodeHtmlEntities(page.countryName);
  const locationName = decodeHtmlEntities(page.locationName);

  if (page.citySlug) {
    return {
      "@type": "City",
      name: locationName,
    };
  }

  return {
    "@type": "Country",
    name: countryName,
  };
}

function getSchemaServiceName(page: ServiceDetailPageData) {
  const serviceTitle = safeSchemaName(
    decodeHtmlEntities(page.service.title).replace(/^best\s+/i, ""),
  );
  const locationName = safeSchemaName(decodeHtmlEntities(page.locationName));
  const titleWithoutLocation = removeTrailingServiceLocation(
    serviceTitle,
    locationName,
  );
  const suffix = /\bservices?\b/i.test(titleWithoutLocation) ? "" : " Services";

  return appendServiceLocationOnce(
    `${titleWithoutLocation}${suffix}`,
    locationName,
  );
}

function getSchemaServiceType(page: ServiceDetailPageData) {
  if (/investment-advisory/i.test(page.service.slug || "")) {
    return "Real Estate Investment Advisory";
  }

  return safeSchemaName(
    decodeHtmlEntities(page.service.title).replace(/^best\s+/i, ""),
  );
}

function StatIcon({
  src,
  alt,
  fallback: Fallback,
}: {
  src?: string;
  alt?: string;
  fallback: LucideIcon;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt || ""}
        width={24}
        height={24}
        className="h-6 w-6 object-contain"
      />
    );
  }

  return <Fallback className="h-6 w-6" />;
}

export default function ServiceDetailPageTemplate({
  page,
  baseUrl,
}: ServiceDetailPageTemplateProps) {
  const pageUrl = buildCanonicalUrl(page.route);
  const pageSchemaUrl = withTrailingSlash(pageUrl);
  const schemaServiceName = getSchemaServiceName(page);
  const serviceSchemaId = `${pageSchemaUrl}#service`;
  const videoSource = getServiceVideoSource(page.overviewVideo?.videoId);
  const hasOverviewVideo = Boolean(videoSource);
  const videoThumbnailUrl =
    (page.overviewVideo?.image
      ? toAbsoluteImageUrl(page.overviewVideo.image)
      : undefined) || videoSource?.thumbnailUrl;
  const serviceTitle = decodeHtmlEntities(page.service.title);
  const serviceDescription = decodeHtmlEntities(page.service.description);
  const locationName = decodeHtmlEntities(page.locationName);
  const heroTitle = decodeHtmlEntities(page.hero.title);
  const heroDescription = decodeHtmlEntities(page.hero.description);
  const heroImageAlt = decodeHtmlEntities(page.hero.imageAlt);
  const introTitle = decodeHtmlEntities(
    page.sectionOne?.title ||
      `Expert ${serviceTitle} Support in ${locationName}`,
  );
  const introDescription = decodeHtmlContentEntities(
    page.sectionOne?.description || page.detailHtml,
  );
  const featureStats = page.featureStats || [];
  const bestCards = page.bestSection?.items || [];
  const benefitsCards = page.benefitsSection?.items || [];
  const serviceContents = (
    page.serviceContents?.length
      ? page.serviceContents
      : page.serviceContent
        ? [page.serviceContent]
        : []
  )
    .map((item) => ({
      ...item,
      title: decodeHtmlEntities(item.title),
      description: decodeHtmlContentEntities(item.description),
    }))
    .filter((item) => item.title || item.description);
  const bestSectionTitle = decodeHtmlEntities(page.bestSection?.title);
  const bestSectionDescription = decodeHtmlContentEntities(
    page.bestSection?.description,
  );
  const benefitsSectionTitle = decodeHtmlEntities(page.benefitsSection?.title);
  const benefitsSectionDescription = decodeHtmlContentEntities(
    page.benefitsSection?.description,
  );
  const processSectionTitle = decodeHtmlEntities(page.processSection?.title);
  const processSectionDescription = decodeHtmlContentEntities(
    page.processSection?.description,
  );
  const propertyTypesHeading = decodeHtmlEntities(page.propertyTypesHeading);
  const estateContentTitle = decodeHtmlEntities(page.estateContent?.title);
  const estateContentDescription = decodeHtmlContentEntities(
    page.estateContent?.description,
  );
  const hasBestSection = Boolean(
    bestSectionTitle || bestSectionDescription || bestCards.length,
  );
  const hasBenefitsSection = Boolean(
    benefitsSectionTitle || benefitsSectionDescription || benefitsCards.length,
  );
  const hasServiceContent = serviceContents.length > 0;
  const hasEstateContent = Boolean(
    estateContentTitle || estateContentDescription,
  );

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE] text-secondary">
      <ServiceSchema
        id={`${page.templateKey}-service-schema`}
        schemaId={serviceSchemaId}
        name={schemaServiceName}
        url={pageUrl}
        serviceType={getSchemaServiceType(page)}
        description={safeSchemaDescription(
          heroDescription || serviceDescription,
        )}
        areaServed={getAreaServed(page)}
        provider={{
          "@id": `${toAbsoluteUrl("/")}#organization`,
        }}
      />
      <section className="custom-container px-3 pt-4 sm:px-4 md:pt-6">
        <div className="relative overflow-hidden rounded-[20px] bg-secondary shadow-[0px_12px_32px_#00000024]">
          <div className="absolute inset-0">
            <Image
              src={page.hero.image}
              alt={heroImageAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-secondary/96 via-secondary/76 to-secondary/24" />
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-6 px-4 py-8 sm:px-5 sm:py-10 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-center lg:gap-8 lg:px-10 lg:py-14 xl:grid-cols-[minmax(0,1fr)_420px] xl:px-12 xl:py-16">
            <div className="min-w-0 max-w-[760px] text-white">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-primary md:text-sm">
                {serviceTitle}
              </p>
              <h1 className="break-words text-[30px] font-bold leading-[38px] sm:text-[34px] sm:leading-[42px] md:text-[46px] md:leading-[54px] xl:text-[54px] xl:leading-[62px]">
                {heroTitle}
              </h1>
              {heroDescription ? (
                <p className="mt-4 max-w-[640px] text-[15px] leading-[25px] text-white/90 md:text-[18px] md:leading-[30px]">
                  {heroDescription}
                </p>
              ) : null}
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="#service-consultation"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-bold text-white transition hover:bg-white hover:text-secondary"
                >
                  Book a Free Consultation
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link
                  href="https://wa.me/971585112282"
                  className="inline-flex h-12 items-center justify-center rounded-lg border border-white/45 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white hover:text-secondary"
                >
                  WhatsApp Us
                </Link>
              </div>

              {page.stats.length ? (
                <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {page.stats.map((stat, index) => {
                    const Icon = heroStats[index % heroStats.length].icon;
                    return (
                      <div
                        key={`${stat.label}-${index}`}
                        className="rounded-[14px] border border-white/14 bg-white/10 p-4 backdrop-blur-sm"
                      >
                        <span className="mb-3 flex h-6 w-6 items-center justify-center text-primary">
                          <StatIcon
                            src={
                              typeof stat.icon === "string"
                                ? stat.icon
                                : undefined
                            }
                            alt={
                              decodeHtmlEntities(stat.iconAlt) ||
                              decodeHtmlEntities(stat.label)
                            }
                            fallback={Icon}
                          />
                        </span>
                        <p className="text-[22px] font-bold leading-[28px]">
                          {decodeHtmlEntities(stat.value)}
                        </p>
                        <p className="mt-1 text-xs font-medium text-white/75">
                          {decodeHtmlEntities(stat.label)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div
              id="service-consultation"
              className="min-w-0 w-full lg:self-start"
            >
              <ServiceConsultationForm source={serviceTitle} />
            </div>
          </div>
        </div>
      </section>

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.templateKey}-breadcrumb-schema`}
        schemaUrl={pageSchemaUrl}
      />

      {featureStats.length ? (
        <section className="custom-container px-4 pb-8 pt-2 md:pb-10 md:pt-4">
          <div className="grid gap-0 overflow-hidden rounded-[16px] border border-[#DFDFDF] bg-white shadow-[0px_14px_34px_#00000014] sm:grid-cols-2 lg:grid-cols-4">
            {featureStats.map((stat, index) => {
              const Icon = serviceStats[index % serviceStats.length].icon;
              return (
                <div
                  key={`${stat.label}-${index}`}
                  className="flex items-center gap-4 border-b border-[#ECECEC] p-5 last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-primary/10 text-primary">
                    <StatIcon
                      src={
                        typeof stat.icon === "string" ? stat.icon : undefined
                      }
                      alt={
                        decodeHtmlEntities(stat.iconAlt) ||
                        decodeHtmlEntities(stat.label)
                      }
                      fallback={Icon}
                    />
                  </span>
                  <div>
                    <p className="text-[20px] font-bold leading-[26px] text-secondary">
                      {decodeHtmlEntities(stat.value)}
                    </p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.02em] text-text/70">
                      {decodeHtmlEntities(stat.label)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <section
        className={`custom-container grid gap-8 px-4 py-10 md:items-center md:py-14 ${
          hasOverviewVideo ? "md:grid-cols-[0.92fr_1fr]" : ""
        }`}
      >
        {hasOverviewVideo ? (
          <div className="relative min-h-[280px] overflow-hidden rounded-[16px] border border-[#DFDFDF] bg-secondary shadow-[0px_10px_28px_#00000018] md:min-h-[430px]">
            {videoSource?.kind === "youtube" ? (
              <iframe
                src={videoSource.embedUrl}
                title={
                  decodeHtmlEntities(page.overviewVideo?.title) ||
                  schemaServiceName
                }
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : videoSource?.kind === "file" ? (
              <video
                controls
                preload="metadata"
                poster={page.overviewVideo?.image}
                className="absolute inset-0 h-full w-full object-cover"
              >
                <source src={videoSource.contentUrl} />
              </video>
            ) : null}
          </div>
        ) : null}

        <div className={hasOverviewVideo ? "" : "max-w-4xl"}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
            About Our Service
          </p>
          <h2 className="text-[30px] font-bold leading-[38px] text-black md:text-[42px] md:leading-[50px]">
            {introTitle}
          </h2>
          {introDescription ? (
            <div
              className="rich-editor-content mt-4 text-[16px] leading-[28px] text-text md:text-[18px] md:leading-[30px]"
              dangerouslySetInnerHTML={{ __html: introDescription }}
            />
          ) : (
            <p className="mt-4 text-[16px] leading-[28px] text-text md:text-[18px] md:leading-[30px]">
              APIL Properties helps you move through the service process with
              practical advice, organized follow-up and a team that understands
              the local real estate market.
            </p>
          )}
          {page.highlights.length ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {page.highlights.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-[12px] border border-[#E6EAF0] bg-white p-3 text-sm font-semibold leading-[22px] text-text shadow-[0px_6px_10px_#0000000D]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {decodeHtmlEntities(item)}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {hasServiceContent ? (
        <section className="custom-container space-y-5 px-4 py-8 md:py-12">
          {serviceContents.map((item, index) => (
            <div
              key={`${item.title || "service-content"}-${index}`}
              className="rounded-[18px] border border-[#DFDFDF] bg-white p-6 shadow-[0px_8px_24px_#0000000D] md:p-8 lg:p-10"
            >
              <div className="grid gap-6 lg:grid-cols-[0.42fr_1fr] lg:items-start">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                    Service Company in {locationName}
                  </p>
                  {item.title ? (
                    <h2 className="text-[28px] font-bold leading-[36px] text-black md:text-[38px] md:leading-[46px]">
                      {item.title}
                    </h2>
                  ) : null}
                </div>
                {item.description ? (
                  <div
                    className="rich-editor-content text-[16px] leading-[28px] text-text md:text-[18px] md:leading-[30px]"
                    dangerouslySetInnerHTML={{
                      __html: item.description,
                    }}
                  />
                ) : null}
              </div>
            </div>
          ))}
        </section>
      ) : null}

      <div className="custom-container px-4">
        <ChartsSection
          id={`service-chart-section-${page.service.slug || "detail"}`}
          eyebrow="Service Data"
          chartMasterData={page.chart_master_data}
          charts={page.chart_masters}
        />
      </div>

      {hasBestSection ? (
        <section className="custom-container px-4 py-8 md:py-12">
          <div className="mb-6 max-w-3xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              Why Choose APIL Properties
            </p>
            <h2 className="text-[28px] font-bold leading-[36px] text-black md:text-[38px] md:leading-[46px]">
              {bestSectionTitle || "Why Clients Choose Us"}
            </h2>
            {bestSectionDescription ? (
              <div
                className="rich-editor-content mt-3 text-text/80"
                dangerouslySetInnerHTML={{ __html: bestSectionDescription }}
              />
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bestCards.map((item, index) => {
              const Icon = chooseUs[index % chooseUs.length].icon;
              const description = decodeHtmlContentEntities(
                "description" in item ? item.description : undefined,
              );
              const title = decodeHtmlEntities(item.title);

              return (
                <div
                  key={item.title}
                  className="group rounded-[14px] border border-[#DFDFDF] bg-white p-5 shadow-[0px_6px_12px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_12px_26px_#00000017]"
                >
                  <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-[12px] bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="text-[17px] font-bold leading-[23px] text-secondary">
                    {title}
                  </h3>
                  {description ? (
                    <div
                      className="rich-editor-content mt-2 text-sm leading-[22px] text-text/75"
                      dangerouslySetInnerHTML={{ __html: description }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {hasBenefitsSection ? (
        <section className="custom-container px-4 py-8 md:py-12">
          <div className="mb-6 max-w-3xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              Benefits of Hiring APIL
            </p>
            <h2 className="text-[28px] font-bold leading-[36px] text-black md:text-[38px] md:leading-[46px]">
              {benefitsSectionTitle || `Benefits of Hiring ${serviceTitle}`}
            </h2>
            {benefitsSectionDescription ? (
              <div
                className="rich-editor-content mt-3 text-text/80"
                dangerouslySetInnerHTML={{ __html: benefitsSectionDescription }}
              />
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefitsCards.map((item, index) => {
              const Icon = chooseUs[index % chooseUs.length].icon;
              const description = decodeHtmlContentEntities(item.description);
              const title = decodeHtmlEntities(item.title);

              return (
                <div
                  key={`${item.title}-${index}`}
                  className="group rounded-[14px] border border-[#DFDFDF] bg-white p-5 shadow-[0px_6px_12px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_12px_26px_#00000017]"
                >
                  <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-[12px] bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={decodeHtmlEntities(item.imageAlt) || title}
                        width={24}
                        height={24}
                        className="h-6 w-6 object-contain"
                      />
                    ) : (
                      <Icon className="h-6 w-6" />
                    )}
                  </span>
                  <h3 className="text-[17px] font-bold leading-[23px] text-secondary">
                    {title}
                  </h3>
                  {description ? (
                    <div
                      className="rich-editor-content mt-2 text-sm leading-[22px] text-text/75"
                      dangerouslySetInnerHTML={{ __html: description }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {page.process.length ? (
        <section className="custom-container px-4 py-8 md:py-12">
          <div className="rounded-[18px] bg-secondary p-6 text-white md:p-8 lg:p-10">
            <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="max-w-3xl">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                  Our Process
                </p>
                <h2 className="text-[28px] font-bold leading-[36px] md:text-[38px] md:leading-[46px]">
                  {processSectionTitle || `How APIL Handles ${serviceTitle}`}
                </h2>
              </div>
              {processSectionDescription ? (
                <p className="max-w-[360px] text-sm leading-[24px] text-white/75">
                  {getSectionText(processSectionDescription)}
                </p>
              ) : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {page.process.map((item, index) => {
                const Icon = processIcons[index] ?? BadgeCheck;
                return (
                  <div
                    key={item.title}
                    className="rounded-[14px] border border-white/12 bg-white/10 p-5"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-white text-secondary">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={
                            decodeHtmlEntities(item.imageAlt) ||
                            decodeHtmlEntities(item.title)
                          }
                          width={24}
                          height={24}
                          className="h-6 w-6 object-contain"
                        />
                      ) : (
                        <Icon className="h-6 w-6" />
                      )}
                    </span>
                    <p className="mt-5 text-sm font-bold text-primary">
                      {decodeHtmlEntities(item.step)}
                    </p>
                    <h3 className="mt-1 text-sm font-bold leading-[21px]">
                      {decodeHtmlEntities(item.title)}
                    </h3>
                    {item.description ? (
                      <div
                        className="rich-editor-content mt-2 text-xs leading-[19px] text-white/75"
                        dangerouslySetInnerHTML={{
                          __html: decodeHtmlContentEntities(item.description),
                        }}
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {page.propertyTypes.length ? (
        <section className="custom-container px-4 py-8 md:py-12">
          <div className="mb-6 max-w-3xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              Property Types We Support
            </p>
            <h2 className="text-[28px] font-bold leading-[36px] text-black md:text-[38px] md:leading-[46px]">
              {propertyTypesHeading ||
                "Service Coverage for Different Real Estate Needs"}
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {page.propertyTypes.map((item, index) => {
              const icons = [Home, BriefcaseBusiness, ClipboardCheck, Wrench];
              const Icon = icons[index % icons.length];
              return (
                <article
                  key={item.title}
                  className="group overflow-hidden rounded-[14px] border border-[#DFDFDF] bg-white shadow-[0px_6px_12px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_12px_26px_#00000017]"
                >
                  <div className="relative h-44 overflow-hidden bg-[#EEF2F6]">
                    <Image
                      src={item.image}
                      alt={
                        decodeHtmlEntities(item.imageAlt) ||
                        decodeHtmlEntities(item.title)
                      }
                      fill
                      sizes="(max-width: 768px) 100vw, 300px"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <div className="mb-3 flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-secondary text-white shadow-[0px_8px_18px_#11356424]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="pt-1 text-[18px] font-bold leading-[24px] text-secondary">
                        {decodeHtmlEntities(item.title)}
                      </h3>
                    </div>
                    <div
                      className="rich-editor-content mt-2 text-sm leading-[22px] text-text/75"
                      dangerouslySetInnerHTML={{
                        __html: decodeHtmlEntities(item.description),
                      }}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {page.properties && page.properties.length > 0 ? (
        <section className="custom-container px-4 py-8 md:py-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <h2 className="text-[28px] font-bold leading-[36px] text-black md:text-[38px] md:leading-[46px]">
              Golden Visa Approved Properties
            </h2>
            <Link
              href={(() => {
                const params = new URLSearchParams();
                const countrySlug = page.country?.slug || page.countrySlug;
                const citySlug = page.city?.slug || page.citySlug;
                if (countrySlug)
                  params.set("filter[country_slug]", countrySlug);
                if (citySlug) params.set("filter[city_slug]", citySlug);
                const query = params.toString();
                return query ? `/properties?${query}` : "/properties";
              })()}
              className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-bold text-white transition hover:bg-secondary whitespace-nowrap"
            >
              View All Properties
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {page.properties.slice(0, 3).map((property) => (
              <PropertyCard key={property.id} property={property as any} />
            ))}
          </div>
        </section>
      ) : null}

      {hasEstateContent ? (
        <section className="custom-container px-4 py-8 md:py-12">
          <div className="grid gap-6 rounded-[18px] border border-[#DFDFDF] bg-white p-6 shadow-[0px_8px_24px_#0000000D] md:p-8 lg:grid-cols-[0.38fr_1fr] lg:p-10">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                Benefits of Real Estate Services
              </p>
              <h2 className="text-[28px] font-bold leading-[36px] text-black md:text-[38px] md:leading-[46px]">
                {estateContentTitle}
              </h2>
            </div>
            {estateContentDescription ? (
              <div
                className="rich-editor-content text-[16px] leading-[28px] text-text md:text-[18px] md:leading-[30px]"
                dangerouslySetInnerHTML={{
                  __html: estateContentDescription,
                }}
              />
            ) : null}
          </div>
        </section>
      ) : null}

      {page.questions && page.questions.length > 0 ? (
        <CountryQuestionsPreviewSection
          locationName={
            page.city?.name || page.locationName || page.countryName || "UAE"
          }
          href={(() => {
            const countrySlug = page.country?.slug || page.countrySlug || "uae";
            const citySlug = page.city?.slug || page.citySlug;
            return citySlug
              ? `/${countrySlug}/${citySlug}/questions`
              : `/${countrySlug}/questions`;
          })()}
          showAction={true}
          countrySlug={page.country?.slug || page.countrySlug || "uae"}
          citySlug={page.city?.slug || page.citySlug}
          questions={page.questions as unknown as IQuestion[]}
        />
      ) : null}

      <FAQSection
        faqs={page.faqs}
        schemaId={`${page.templateKey}-faq-schema`}
        schemaUrl={pageUrl}
        title={`${serviceTitle} FAQs`}
      />

      <section className="custom-container px-4 pb-10 pt-4 md:pb-16">
        <div className="relative overflow-hidden rounded-[18px] bg-secondary p-7 text-white shadow-[0px_14px_34px_#00000018] md:p-10 lg:p-12">
          <div className="relative z-10 grid gap-7 md:grid-cols-[1fr_auto] md:items-center">
            <div className="max-w-[720px]">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                Free Consultation
              </p>
              <h2 className="text-[30px] font-bold leading-[38px] md:text-[40px] md:leading-[48px]">
                Ready to Discuss {serviceTitle}?
              </h2>
              <p className="mt-3 text-sm leading-[24px] text-white/80 md:text-base md:leading-[28px]">
                Speak with APIL Properties and get clear service guidance for
                your next real estate step.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link
                href="#service-consultation"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-white transition hover:bg-white hover:text-secondary"
              >
                Book Free Consultation
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href="https://wa.me/971585112282"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-white/40 px-5 text-sm font-bold text-white transition hover:bg-white hover:text-secondary"
              >
                WhatsApp Us
              </Link>
            </div>
          </div>
          <div className="absolute bottom-0 right-0 h-40 w-72 opacity-20">
            <Image
              src="/assets/images/APIL-White.png"
              alt=""
              fill
              className="object-contain"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
