import type { CountryDevelopersPageData } from "@/data/ar/developers";
import Breadcrumbs from "../seo/Breadcrumbs";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import { ChartsSection } from "@/components/charts";
import DeveloperLogoGrid from "./DeveloperLogoGrid";
import FAQSection from "../seo/FAQSection";
import PageHeroSection from "../shared/PageHeroSection";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  formatItemListItems,
} from "@/utils/structured-data";

interface CountryDevelopersPageTemplateProps {
  page: CountryDevelopersPageData;
  baseUrl?: string;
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

export default function CountryDevelopersPageTemplate({
  page,
  baseUrl,
}: CountryDevelopersPageTemplateProps) {
  const countryName = page.shortCountryName;
  const pageUrl = withTrailingSlash(buildCanonicalUrl(page.route));
  const siteUrl = buildCanonicalUrl("/");
  const websiteId = `${siteUrl}#website`;
  const developerCards = page.developers.map((developer) => ({
    name: developer.name,
    href: `${page.route}/${developer.slug}`,
    logo: developer.logo,
    logoAlt: `${developer.name} logo`,
    description: developer.description,
  }));
  const developerItems = formatItemListItems(
    developerCards.map((developer) => ({
      title: developer.name,
      href: developer.href,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const developerListId = `${pageUrl}#developers`;

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${page.countrySlug}-developers-collectionpage-schema`}
        schemaId={`${pageUrl}#collectionpage`}
        name={`مطورو العقارات في ${countryName}`}
        headline={page.hero.title}
        description={page.hero.description}
        url={pageUrl}
        mainEntity={
          developerItems.length ? { "@id": developerListId } : undefined
        }
        websiteId={websiteId}
      />
      <ItemListSchema
        id={`${page.countrySlug}-developers-item-list-schema`}
        schemaId={developerListId}
        name={`مطورو العقارات في ${countryName}`}
        items={developerItems}
        itemType="intent"
        itemShape="flat"
        itemListOrder="https://schema.org/ItemListOrderAscending"
      />

      <PageHeroSection
        title={page.hero.title}
        description={page.hero.description}
        image={page.hero.image}
        imageAlt={page.hero.imageAlt}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.countrySlug}-developers-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      <DeveloperLogoGrid
        title={`مطورو العقارات في ${countryName}`}
        description={`تصفح مطوري العقارات في ${countryName} وافتح كل ملف للاطلاع على المشاريع والعقارات ومعلومات المطور.`}
        developers={developerCards}
      />

      {!page.contentBlocks?.some((b) => Boolean((b as any).chartMaster || (b as any).chart_master)) ? (
        <div className="custom-container px-4">
          <ChartsSection
            locale="ar-AE-u-nu-arab"
            id={`${page.countrySlug}-developers-chart-section`}
            eyebrow="بيانات المطورين"
            chartMasterData={(page as any).chart_master_data}
            charts={(page as any).chart_masters}
          />
        </div>
      ) : null}

      {page.contentBlocks?.length || page.seoContentHtml ? (
        <CountrySeoContentSection
          contentBlocks={page.contentBlocks}
          htmlContent={page.seoContentHtml}
        />
      ) : null}

      {page.faqs.length ? (
        <FAQSection
          faqs={page.faqs}
          schemaId={`${page.countrySlug}-developers-faq-schema`}
          schemaUrl={pageUrl}
        />
      ) : null}
    </main>
  );
}
