import type { ServicesPageData } from "@/data/services";
import { ChartsSection } from "@/components/charts";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import PageHeroSection from "../shared/PageHeroSection";
import ServiceCategoryGrid from "./ServiceCategoryGrid";
import ServiceCityGrid from "./ServiceCityGrid";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";
import { formatItemListItems, buildCanonicalUrl } from "@/utils/structured-data";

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

function getSchemaServiceName(name: string) {
  return name.replace(/^best\s+/i, "").trim();
}

interface ServicesPageTemplateProps {
  page: ServicesPageData;
  baseUrl?: string;
}

export default function ServicesPageTemplate({
  page,
  baseUrl,
}: ServicesPageTemplateProps) {
  const pageUrl = withTrailingSlash(buildCanonicalUrl(page.route));
  const siteUrl = buildCanonicalUrl("/");
  const websiteId = `${siteUrl}#website`;

  const serviceCategoryItems = formatItemListItems(
    page.serviceCategories.map((category) => ({
      name: getSchemaServiceName(category.title),
      url: category.href,
    }))
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${page.templateKey}-collectionpage-schema`}
        schemaId={`${pageUrl}#collectionpage`}
        name={page.hero.title || page.seo.title}
        description={page.hero.description || page.seo.description}
        url={pageUrl}
        websiteId={websiteId}
        mainEntity={{ "@id": `${pageUrl}#services` }}
        publisher={{ "@id": `${siteUrl}#organization` }}
      />
      <ItemListSchema
        id={`${page.templateKey}-services-schema`}
        schemaId={`${pageUrl}#services`}
        name={page.hero.title || page.seo.title}
        items={serviceCategoryItems}
        itemType="service"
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
        schemaId={`${page.templateKey}-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      {page.cityCards?.length ? (
        <ServiceCityGrid
          title="Explore Services by Emirate"
          items={page.cityCards}
        />
      ) : null}

      <ServiceCategoryGrid
        title="Service Categories"
        items={page.serviceCategories}
      />

      <CountrySeoContentSection
        blocks={page.seoBlocks}
        htmlContent={page.seoContentHtml}
        contentBlocks={page.contentBlocks}
      />

      {!page.contentBlocks?.some((b) => Boolean((b as any).chartMaster || (b as any).chart_master)) ? (
        <div className="custom-container px-4">
          <ChartsSection
            id={`${page.templateKey}-chart-section`}
            eyebrow="Service Data"
            chartMasterData={page.chart_master_data}
            charts={page.chart_masters}
          />
        </div>
      ) : null}

      <FAQSection
        faqs={page.faqs}
        schemaId={`${page.templateKey}-faq-schema`}
      />
    </main>
  );
}
