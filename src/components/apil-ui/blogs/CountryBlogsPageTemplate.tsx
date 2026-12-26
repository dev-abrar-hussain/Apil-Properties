import type { CountryBlogsPageData } from "@/data/blogs";
import { ChartsSection } from "@/components/charts";
import Breadcrumbs from "../seo/Breadcrumbs";
import BlogPreviewCard from "./BlogPreviewCard";
import Pagination from "../shared/Pagination";
import PageHeroSection from "../shared/PageHeroSection";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  formatItemListItems,
} from "@/utils/structured-data";
import {
  appendListingPaginationReference,
  type ListingPaginationSeoState,
} from "@/utils/listingPaginationSeo";

interface CountryBlogsPageTemplateProps {
  page: CountryBlogsPageData;
  baseUrl?: string;
  paginationSeo?: ListingPaginationSeoState;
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

export default function CountryBlogsPageTemplate({
  page,
  baseUrl,
  paginationSeo,
}: CountryBlogsPageTemplateProps) {
  const pageUrl = withTrailingSlash(
    buildCanonicalUrl(paginationSeo?.canonicalRoute || page.route),
  );
  const schemaPage = paginationSeo?.page || 1;
  const heroDescription = page.hero.description;
  const collectionName = appendListingPaginationReference(
    page.hero.title,
    schemaPage,
    "en",
  );
  const blogListName = appendListingPaginationReference(
    `Real Estate Blog in ${page.shortCountryName}`,
    schemaPage,
    "en",
  );
  const blogItems = formatItemListItems(
    page.blogs
      .filter((blog) => blog.main_title_slug)
      .map((blog) => ({
        title: blog.main_title,
        href: `${page.route}/${blog.main_title_slug}`,
      })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${page.countrySlug}-blog-collectionpage-schema`}
        schemaId={`${pageUrl}#collectionpage`}
        name={collectionName}
        description={heroDescription}
        url={pageUrl}
        websiteId={`${buildCanonicalUrl("/")}#website`}
        mainEntity={{
          "@id": `${pageUrl}#blogs`,
        }}
        breadcrumb={{
          "@id": `${pageUrl}#breadcrumb`,
        }}
        publisher={{
          "@id": `${buildCanonicalUrl("/")}#organization`,
        }}
      />
      <ItemListSchema
        id={`${page.countrySlug}-blog-itemlist-schema`}
        schemaId={`${pageUrl}#blogs`}
        name={blogListName}
        items={blogItems}
        itemShape="flat"
      />

      <PageHeroSection
        title={page.hero.title}
        description={heroDescription}
        image={page.hero.image}
        imageAlt={page.hero.imageAlt}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.countrySlug}-blog-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      <section className="custom-container px-4 py-7 md:py-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {page.blogs.map((blog) => {
            if (!blog.main_title_slug) return null;

            return (
              <BlogPreviewCard
                key={blog.id || blog.main_title_slug}
                blog={blog}
                href={`${page.route}/${blog.main_title_slug}`}
              />
            );
          })}
        </div>

        {page.pagination ? (
          <Pagination
            currentPage={page.pagination.current_page}
            lastPage={page.pagination.last_page}
            basePath={page.route}
            navigationMode="document"
          />
        ) : null}
      </section>

      {!page.contentBlocks?.some((b) => Boolean((b as any).chartMaster || (b as any).chart_master)) ? (
        <div className="custom-container px-4">
          <ChartsSection
            id={`${page.countrySlug}-blogs-chart-section`}
            eyebrow="Blog Data"
            chartMasterData={page.chart_master_data}
            charts={page.chart_masters}
          />
        </div>
      ) : null}

      {!paginationSeo?.isSecondaryPage ? (
        page.contentBlocks?.length ? (
          <CountrySeoContentSection contentBlocks={page.contentBlocks} />
        ) : page.seoContentHtml ? (
          <CountrySeoContentSection htmlContent={page.seoContentHtml} />
        ) : null
      ) : null}
    </main>
  );
}
