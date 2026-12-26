import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CachedFetchAr, CachedFetchArOptional } from "@/utils/fetchAr";
import StickySectionNav from "@/ar_components/project/StickySectionNav";
import ProjectHighlights from "@/ar_components/project/ProjectHighlights";
import ProjectAmenities from "@/ar_components/project/ProjectAmenities";
import FAQ from "@/ar_components/ui/faqs";
import BasicConsultationForm from "@/ar_components/inquiry/BasicConsultationForm";
import ProjectFloorPlans from "@/ar_components/project/ProjectFloorPlans";
import AgentCard from "@/ar_components/property/Agentcard";
import PropertyInquiryForm from "@/ar_components/inquiry/PropertyInquiryForm";
import CreateAlertPopup from "@/ar_components/inquiry/CreateAlert";
import type { IContactUsResponse } from "@/types/contactUs";
import HousingDevelopmentSchema from "../../schema/HousingDevelopmentSchema";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/ar_components/apil-ui/seo/Breadcrumbs";
import ProjectHero from "@/ar_components/project/ProjectHero";
import ProjectOffersSection from "@/components/project/ProjectOffersSection";
import ProjectPropertiesSection from "@/components/project/ProjectPropertiesSection";
import ProjectPaymentPlanSchedule from "@/components/project/ProjectPaymentPlanSchedule";
import ProjectPaymentCalculator from "@/components/project/ProjectPaymentCalculator";
import ProjectCard from "../ProjectCard";
import { resolveCitySlug, resolveCountrySlug } from "@/utils/locationSlug";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import { resolveCityPage } from "@/utils/cityPageFetch";
import { fetchProjectProperties } from "@/utils/projectProperties";
import {
  fetchRelatedCityProjects,
  getProjectCitySlug,
} from "@/utils/projectRelatedProjects";
import {
  hasPaymentPlanItemData,
  hasProjectMilestoneData,
} from "@/utils/projectPaymentPlan";

const imgBase = process.env.NEXT_PUBLIC_IMG_URL || "";

// Safely extract string from fields that may be {en: '...', ar: '...'} objects
function str(val: any, fallback = "غير متوفر"): string {
  if (!val) return fallback;
  if (typeof val === "string") return val;
  if (typeof val === "object") return val.ar || val.en || fallback;
  return String(val);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getProjectData(slug: string): Promise<any | null> {
  try {
    const res = await CachedFetchAr<any>(`projects/${slug}`);
    if (res?.data && !res?.project_name) {
      return res.data;
    }
    return res;
  } catch {
    return null;
  }
}

type NamedEntity = {
  name?: string | null;
  slug?: string | null;
  country_name?: string | null;
  city_name?: string | null;
  community_area_name?: string | null;
};

type EntityValue = string | number | NamedEntity | null | undefined;

function cleanText(value?: string | number | null) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasMeaningfulHtml(value?: string | null) {
  if (!value) return false;

  return Boolean(
    value
      .replace(/&(?:nbsp|#160|#xA0);/gi, " ")
      .replace(/\u00a0|\u200b/g, " ")
      .replace(/<br\s*\/?\s*>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

function slugify(value?: string | number | null) {
  return cleanText(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getEntityName(value: EntityValue, fallback?: string | null) {
  if (typeof value === "string" || typeof value === "number") {
    return cleanText(value) || cleanText(fallback);
  }

  if (value && typeof value === "object") {
    return cleanText(
      value.name ||
        value.country_name ||
        value.city_name ||
        value.community_area_name ||
        fallback,
    );
  }

  return cleanText(fallback);
}

async function buildProjectBreadcrumbs(
  project: any,
  slug: string,
  projectName: string,
): Promise<BreadcrumbItem[]> {
  const rawCountryName = getEntityName(project.country, "الإمارات") || "الإمارات";
  const countrySlug = resolveCountrySlug(project.country, project.country_slug, rawCountryName);

  const rawCityName = getEntityName(project.city, "دبي") || "دبي";
  const citySlug =
    getProjectCitySlug(project) ||
    resolveCitySlug(project.city, project.city_slug, rawCityName);
  const [countryPage, cityPage] = await Promise.all([
    resolveCountryPage(countrySlug, "ar"),
    resolveCityPage(countrySlug, citySlug, "ar"),
  ]);
  const countryName = countryPage?.shortName || rawCountryName;
  const cityName = cityPage?.name || rawCityName;

  return [
    { label: "الرئيسية", href: "/ar" },
    { label: countryName, href: `/ar/${countrySlug}` },
    { label: cityName, href: `/ar/${countrySlug}/${citySlug}` },
    { label: "مشاريع على الخارطة", href: "/ar/projects" },
    { label: projectName, href: `/ar/projects/${slug}` },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectData(slug);

  if (!project) {
    return {
      title: "المشروع غير موجود",
      description: "لم يتم العثور على المشروع المطلوب.",
    };
  }

  const seo = project.seo_data;
  const projectName = str(project.project_name);
  const devName = str(project.developer?.name);
  const overviewDesc = str(project.overview?.description, "");

  return {
    title:
      seo?.meta_title ||
      `${projectName} | مشروع فاخر على الخارطة في دبي | أبيل العقارية`,
    description:
      seo?.meta_description ||
      `اكتشف ${projectName} من ${devName}. ${overviewDesc.substring(0, 150)}...`,
    keywords:
      seo?.meta_keyword ||
      `${projectName}, ${devName}, عقارات دبي, مشاريع على الخارطة`,
    alternates: {
      canonical:
        seo?.canonical_url ||
        `${process.env.NEXT_PUBLIC_AR_BASE_URL}/projects/${slug}`,
      languages: {
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/projects/${slug}`,
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/projects/${slug}`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/projects/${slug}`,
      },
    },
    openGraph: {
      title: projectName,
      description: overviewDesc.substring(0, 200),
      url: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/projects/${slug}`,
      images:
        project.images
          ?.slice(0, 3)
          .map((img: any) => `${imgBase}/${img.image}`) || [],
      type: "website",
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, contactUsRes, masterPlanRes] = await Promise.all([
    getProjectData(slug),
    CachedFetchAr<IContactUsResponse>("contact-us?", 0).catch(() => null),
    CachedFetchArOptional<any>(`projects/${slug}/master-plan`, 3600).catch(() => null),
  ]);

  if (!project) {
    notFound();
  }

  const hasMasterPlanData = Boolean(
    masterPlanRes &&
      !masterPlanRes?.message?.toLowerCase().includes("not found") &&
      (masterPlanRes?.id || masterPlanRes?.section || masterPlanRes?.data || masterPlanRes?.hero_sections)
  );

  const contactUs = contactUsRes?.data?.[0];
  const [relatedProjects, projectProperties] = await Promise.all([
    fetchRelatedCityProjects({ project, currentSlug: slug, locale: "ar" }),
    fetchProjectProperties({ project, projectSlug: slug, locale: "ar" }),
  ]);

  const getImg = (path: string | null | undefined) =>
    path ? `${imgBase}/${path}` : "/assets/images/property1.webp";
  const getOptionalImg = (path: string | null | undefined) => {
    if (!path) return null;
    if (/^https?:\/\//i.test(path)) return path;
    const base = imgBase.replace(/\/+$/, "");
    const imagePath = String(path).replace(/^\/+/, "");
    return base ? `${base}/${imagePath}` : `/${imagePath}`;
  };

  const projectName = str(project.project_name);
  const breadcrumbItems = await buildProjectBreadcrumbs(
    project,
    slug,
    projectName,
  );
  const devName = str(project.developer?.name);
  const communityName = str(project.community_area?.name);
  const projectCityName =
    breadcrumbItems[2]?.label || getEntityName(project.city, "");
  const projectCountryName = getEntityName(project.country, "");
  const lat = project.latitude ? parseFloat(project.latitude) : null;
  const lng = project.longitude ? parseFloat(project.longitude) : null;
  const startingPrice = str(project.top_card?.starting_price);
  const handover = str(project.top_card?.handover);
  const categories = project.categories?.map((c: any) => str(c.name)) || [];
  const categoryLinks = (project.categories || [])
    .map((category: any) => {
      if (!category?.name || !category?.slug) return null;

      return {
        label: str(category.name),
        href: `/ar/projects/${slug}/${category.slug}`,
      };
    })
    .filter(Boolean);
  const propertyTypesText =
    categories.length > 0 ? categories.join(" | ") : "غير متوفر";

  const heroImages =
    project.images?.length > 0
      ? project.images.map((img: any) => getImg(img.image))
      : [getImg(project.project_image)];

  const highlightTitle = str(project.highlight?.title, "أبرز المميزات");
  const highlights = project.highlight?.items || [];

  const overviewTitle = str(project.overview?.title, "نظرة عامة على المشروع");
  const overviewText = str(project.overview?.description);

  const masterPlanTitle = str(project.master_plan?.title, "المخطط الرئيسي");
  const masterPlanText = project.master_plan?.description
    ? str(project.master_plan.description)
    : null;
  const masterPlanImage = getOptionalImg(project.master_plan?.image);
  const masterPlanImageAlt =
    str(project.master_plan?.image_alt, "") ||
    str(project.master_plan?.img_alt, "") ||
    `المخطط الرئيسي لمشروع ${projectName}`;

  const floorPlanTitle = str(project.floor_plans?.title, "مخططات الطوابق");
  const floorPlanDesc = str(project.floor_plans?.description);
  const floorPlanItems = project.floor_plans?.items || [];

  const startingPriceTitle = str(
    project.starting_price?.title,
    "السعر المبدئي",
  );
  const startingPriceText = project.starting_price?.description
    ? str(project.starting_price.description)
    : null;
  const hasStartingPriceContent = hasMeaningfulHtml(startingPriceText);

  const paymentPlanTitle = str(project.payment_plan?.title, "خطة الدفع");
  const paymentPlanItems = Array.isArray(project.payment_plan?.items)
    ? project.payment_plan.items.filter(hasPaymentPlanItemData)
    : [];
  const paymentPlanCardItems = Array.isArray(project.payment_plan_card?.items)
    ? project.payment_plan_card.items.filter(hasPaymentPlanItemData)
    : [];
  const paymentMilestones = Array.isArray(project.milestones)
    ? project.milestones.filter(hasProjectMilestoneData)
    : [];
  const hasPaymentPlanItems = paymentPlanItems.length > 0;
  const hasPaymentPlanCards = paymentPlanCardItems.length > 0;
  const hasPaymentMilestones = paymentMilestones.length > 0;
  const hasPaymentCalculator =
    hasPaymentMilestones &&
    projectProperties.some((property) => Number(property.price) > 0);
  const hasPaymentContent =
    hasPaymentPlanItems || hasPaymentPlanCards || hasPaymentCalculator;

  const locationTitle = str(
    project.location_advantage?.title,
    "الموقع والاتصال",
  );
  const locationDesc = str(
    project.location_advantage?.description,
    `يقع في موقع استراتيجي في ${communityName}.`,
  );
  const locationItems = (project.location_advantage?.items || []).map(
    (item: string) => item.replace(/^•\s*/, ""),
  );

  const amenitiesTitle = str(project.amenities?.title, "المرافق ونمط الحياة");
  const amenitiesDesc = str(project.amenities?.description);
  const amenitiesItems = project.amenities?.items || [];

  const investTitle = str(
    project.investment_highlights?.title,
    "لماذا تستثمر في هذا المشروع؟",
  );
  const investDesc = str(project.investment_highlights?.description);
  const investItems = project.investment_highlights?.items || [];

  const aboutDevTitle = str(
    project.about_developer?.section_title,
    "عن المطور",
  );
  const aboutDevName = str(project.about_developer?.developer_name, devName);
  const aboutDevDesc = str(project.about_developer?.description);

  const faqs = project.faq || [];

  const rawVideoUrl =
    typeof project.video?.video === "string" ? project.video.video.trim() : "";
  const normalizedVideoPath = rawVideoUrl
    .replace(/\\/g, "/")
    .replace(/^\/+/, "");
  const mediaBase = imgBase.replace(/\/+$/, "");
  const hasValidVideo = Boolean(
    rawVideoUrl &&
    rawVideoUrl !== "/" &&
    !["null", "undefined", "n/a", "na"].includes(rawVideoUrl.toLowerCase()),
  );
  const videoUrl = hasValidVideo
    ? encodeURI(
        /^https?:\/\//i.test(rawVideoUrl)
          ? rawVideoUrl
          : `${mediaBase}/${normalizedVideoPath}`,
      )
    : undefined;

  const extractNumericPrice = (price: any): string | undefined => {
    if (price === null || price === undefined || price === "") return undefined;
    const normalizedDigits = String(price)
      .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
      .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
    const numeric = normalizedDigits.replace(/[^0-9]/g, "");
    return numeric ? numeric : undefined;
  };

  const sectionNavItems = [
    { id: "highlights", label: "المميزات" },
    { id: "overview", label: "نظرة عامة" },
    { id: "property-types", label: "أنواع العقارات" },
    { id: "floor-plans", label: "مخططات الطوابق" },
    ...(hasPaymentContent
      ? [{ id: "payment-plan", label: "خطة الدفع" }]
      : []),
    { id: "amenities", label: "المرافق" },
    { id: "location", label: "الموقع" },
    { id: "faqs", label: "الأسئلة الشائعة" },
  ];

  return (
    <div className="min-h-screen bg-white" dir="rtl">
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId={`ar-project-${project.id || slug}-breadcrumb-schema`}
        schemaUrl={`${process.env.NEXT_PUBLIC_AR_BASE_URL || ""}/projects/${slug}`}
      />
      <HousingDevelopmentSchema
        name={projectName}
        webPageName={str(project.seo_data?.meta_title, projectName)}
        url={`${process.env.NEXT_PUBLIC_AR_BASE_URL}/projects/${slug}`}
        description={overviewText}
        webPageDescription={str(project.seo_data?.meta_description, overviewText)}
        image={heroImages[0] || ""}
        addressLocality={communityName}
        addressRegion={projectCityName}
        addressCountry={projectCountryName}
        priceCurrency="AED"
        price={extractNumericPrice(startingPrice)}
        sellerIdUrl={`${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/#organization`}
      />

      <ProjectHero
        projectName={projectName}
        developer={devName}
        location={communityName}
        cityName={projectCityName}
        startingPrice={startingPrice}
        handover={handover}
        paymentPlan={propertyTypesText}
        unitTypes={
          categoryLinks.length > 0
            ? categoryLinks
            : categories.length > 0
              ? categories
              : ["غير متوفر"]
        }
        videoUrl={videoUrl}
        images={heroImages}
        {...(resolveCitySlug(project.city, project.city_slug, getEntityName(project.city, "")) ===
        "dubai"
          ? { isDldVerified: true }
          : {})}
      />

      <StickySectionNav
        items={sectionNavItems}
        ctaLabel="تحدث إلى مستشار"
        ctaFormTitle={`استفسر عن ${projectName}`}
        ctaSource={`زر الاستفسار الثابت للمشروع - ${projectName}`}
      />

      <ProjectOffersSection offers={project.offers} locale="ar" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="flex flex-wrap lg:flex-nowrap justify-between gap-7">
          <div className="w-full lg:w-[70%]">
            {/* Highlights */}
            <section id="highlights" className="mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                {highlightTitle}
              </h2>
              {highlights.length > 0 ? (
                <ProjectHighlights highlights={highlights} />
              ) : (
                <p className="text-gray-500">غير متوفر</p>
              )}
            </section>

            {/* Overview */}
            <section id="overview" className="mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                {overviewTitle}
              </h2>
              <div className="prose max-w-none">
                <div
                  className="rich-editor-content text-base md:text-lg text-gray-700 leading-relaxed whitespace-pre-line"
                  dangerouslySetInnerHTML={{ __html: overviewText }}
                />
              </div>
            </section>

            {/* Property Types */}
            <section id="property-types" className="mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                أنواع العقارات المتاحة
              </h2>
              <div className="flex flex-wrap gap-3">
                {categories.length > 0 ? (
                  categories.map((type: string, idx: number) => (
                    <div
                      key={idx}
                      className="bg-white border-2 border-gray-200 rounded-lg px-6 py-4 hover:border-primary hover:shadow-md transition-all"
                    >
                      <p className="text-lg font-semibold text-gray-800">
                        {type}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">غير متوفر</p>
                )}
              </div>
            </section>

            <ProjectPropertiesSection
              properties={projectProperties}
              projectName={projectName}
              projectSlug={slug}
              locale="ar"
            />

            {/* Master Plan */}
            {(masterPlanText || masterPlanImage) && (
              <section id="master-plan" className="mb-12">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                  {masterPlanTitle}
                </h2>
                {masterPlanText ? (
                  <div className="prose max-w-none">
                    <div
                      className="rich-editor-content text-base md:text-lg text-gray-700 leading-relaxed whitespace-pre-line"
                      dangerouslySetInnerHTML={{ __html: masterPlanText }}
                    />
                  </div>
                ) : null}

                {masterPlanImage ? (
                  hasMasterPlanData ? (
                    <Link
                      href={`/ar/projects/${slug}/master-plan`}
                      className="group relative mt-6 block overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-sm"
                    >
                      <Image
                        src={masterPlanImage}
                        alt={masterPlanImageAlt}
                        width={900}
                        height={620}
                        className="h-auto w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 1024px) 100vw, 100vw"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                        <span className="inline-flex rounded-lg bg-white/95 px-4 py-2 text-sm font-semibold text-primary shadow-sm">
                          استكشف المخطط
                        </span>
                      </div>
                    </Link>
                  ) : (
                    <div className="relative mt-6 block overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-sm">
                      <Image
                        src={masterPlanImage}
                        alt={masterPlanImageAlt}
                        width={900}
                        height={620}
                        className="h-auto w-full object-cover"
                        sizes="(max-width: 1024px) 100vw, 100vw"
                      />
                    </div>
                  )
                ) : null}

                {hasMasterPlanData && (
                  <div className="mt-8 flex flex-col gap-4 rounded-xl bg-gradient-to-r from-primary/5 to-secondary/5 p-6 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-base font-semibold text-gray-900">
                        استكشف المخطط الرئيسي الكامل لمشروع {projectName}
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        شاهد تخطيط المجتمع والمساحات المفتوحة وتفاصيل المشروع.
                      </p>
                    </div>
                    <Link
                      href={`/ar/projects/${slug}/master-plan`}
                      className="inline-flex w-fit shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-secondary hover:shadow-xl"
                    >
                      عرض المخطط الكامل
                      <span className="mr-2" aria-hidden="true">
                        &larr;
                      </span>
                    </Link>
                  </div>
                )}
              </section>
            )}

            {/* Floor Plans */}
            <section id="floor-plans" className="mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                {floorPlanTitle}
              </h2>
              <div
                className="rich-editor-content text-base text-gray-600 mb-6 leading-relaxed whitespace-pre-line"
                dangerouslySetInnerHTML={{ __html: floorPlanDesc }}
              />
              {floorPlanItems.length > 0 ? (
                <ProjectFloorPlans
                  unitTypes={floorPlanItems.map((item: any) => ({
                    label: item.name || "غير متوفر",
                    sizeFromSqft:
                      parseInt(
                        String(item.size || "0").replace(/[^0-9]/g, ""),
                      ) || 0,
                    priceFromAED:
                      parseInt(
                        String(item.price || "0").replace(/[^0-9]/g, ""),
                      ) || 0,
                    floorPlanImages:
                      item.images?.map((img: any) => getImg(img.image)) || [],
                  }))}
                  projectName={projectName}
                />
              ) : (
                <p className="text-gray-500">غير متوفر</p>
              )}
            </section>

            {/* Starting Price */}
            {hasStartingPriceContent && startingPriceText && (
              <section id="starting-price" className="mb-12">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                  {startingPriceTitle}
                </h2>
                <div className="prose max-w-none">
                  <div
                    className="rich-editor-content text-base md:text-lg text-gray-700 leading-relaxed whitespace-pre-line"
                    dangerouslySetInnerHTML={{ __html: startingPriceText }}
                  />
                </div>
              </section>
            )}

            {/* Payment Plan */}
            {hasPaymentContent && (
              <section id="payment-plan" className="mb-12">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                  {paymentPlanTitle}
                </h2>
                {(hasPaymentPlanItems || hasPaymentPlanCards) && (
                  <ProjectPaymentPlanSchedule
                    plan={project.payment_plan}
                    cardPlan={project.payment_plan_card}
                    locale="ar"
                  />
                )}
                {hasPaymentCalculator && (
                  <ProjectPaymentCalculator
                    milestones={paymentMilestones}
                    properties={projectProperties}
                    locale="ar"
                    projectName={projectName}
                  />
                )}
              </section>
            )}

            {/* Location */}
            <section id="location" className="mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                {locationTitle}
              </h2>
              <div
                className="rich-editor-content text-base text-gray-600 mb-6 leading-relaxed whitespace-pre-line"
                dangerouslySetInnerHTML={{ __html: locationDesc }}
              />
              {locationItems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  {locationItems.map((advantage: string, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="text-primary mt-0.5 flex-shrink-0"
                      >
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <p className="text-sm md:text-base text-gray-700">
                        {advantage}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 mb-8">غير متوفر</p>
              )}

              {lat && lng && (
                <div className="rounded-xl overflow-hidden border border-gray-200 shadow-md">
                  <iframe
                    src={`https://www.google.com/maps?q=${lat},${lng}&hl=ar;z=14&output=embed`}
                    width="100%"
                    height="400"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-[30%] mb-10">
            <AgentCard
              useParagraphTags
              agentData={{
                id: project.agent?.id || 1,
                name: "خالد خان",
                phone_number: contactUs?.phone_number || "+971585112282",
                email: contactUs?.email || "inquiry@apilproperties.com",
                image:
                  project.agent?.image ||
                  "agents/2025/04/Agentimg-01_1745070332.jpg",
                whatsapp_number: contactUs?.whatsapp_number || "+971585112282",
              }}
            />
            <div className="sticky top-2 mt-6">
              <div className="mb-4">
                <CreateAlertPopup
                  communityName={communityName}
                  communityId={project.community_area?.id || null}
                />
              </div>
              <PropertyInquiryForm
                useParagraphTags
                source={`تفاصيل المشروع - ${projectName}`}
                propertyId={project.id || 0}
              />
            </div>
          </div>
        </div>

        {/* Full Width Sections */}
        {/* Amenities */}
        <section id="amenities" className="mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
            {amenitiesTitle}
          </h2>
          <ProjectAmenities
            amenities={amenitiesItems.map((item: any) =>
              typeof item === "string"
                ? { text: item }
                : {
                    text: item.text || "غير متوفر",
                    image: item.image || null,
                    image_alt: item.image_alt || null,
                  },
            )}
            description={amenitiesDesc}
          />
        </section>

        {/* Why Invest */}
        <section id="why-invest" className="mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
            {investTitle}
          </h2>
          {investDesc && investDesc !== "غير متوفر" && (
            <div
              className="rich-editor-content text-base md:text-lg text-gray-700 mb-6 leading-relaxed max-w-4xl whitespace-pre-line"
              dangerouslySetInnerHTML={{ __html: investDesc }}
            />
          )}
          {investItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {investItems.map((reason: string, idx: number) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-5 bg-white border border-gray-200 rounded-lg hover:shadow-md hover:border-primary transition-all"
                >
                  <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold">
                    {idx + 1}
                  </div>
                  <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                    {reason}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">غير متوفر</p>
          )}
        </section>

        {/* About Developer */}
        <section id="developer" className="mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
            {aboutDevTitle}
          </h2>
          <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8 shadow-sm">
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">
              {aboutDevName}
            </h3>
            <div
              className="rich-editor-content text-base md:text-lg text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: aboutDevDesc }}
            />
          </div>
        </section>

        {relatedProjects.length > 0 && (
          <section id="related-projects" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
              المزيد من المشاريع في {projectCityName}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProjects.map((relatedProject: any) => (
                <ProjectCard
                  key={relatedProject.id || relatedProject.slug}
                  project={relatedProject}
                />
              ))}
            </div>
          </section>
        )}

        {/* FAQs */}
        {faqs.length > 0 && (
          <section id="faqs" className="mb-12">
            <FAQ
              faqDataList={faqs.map((faq: any, idx: number) => ({
                id: idx + 1,
                question: faq.question || "غير متوفر",
                answer: faq.answer || "غير متوفر",
              }))}
            />
          </section>
        )}

        <section id="inquire" className="mb-12 scroll-mt-40">
          <BasicConsultationForm
            imageUrl="/assets/images/Form BG.png"
            source={`تفاصيل المشروع - ${projectName}`}
          />
        </section>
      </div>
    </div>
  );
}
