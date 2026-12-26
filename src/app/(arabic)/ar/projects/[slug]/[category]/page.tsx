import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CachedFetchAr } from "@/utils/fetchAr";
import type { Metadata } from "next";
import type { IPropertyResponse } from "@/types/property";
import FAQ from "@/ar_components/ui/faqs";
import PropertyList from "./PropertyList";
import Breadcrumbs from "@/components/ar_components/apil-ui/seo/Breadcrumbs";
import { buildCanonicalUrl } from "@/utils/structured-data";

type ProjectCategory = {
  id?: number | string;
  name: string;
  slug: string;
};

type ProjectListingPageData = {
  id: number;
  project?: {
    id: number | string;
    project_name: string;
    slug: string;
  };
  category?: {
    id: number | string;
    category_name: string;
    slug: string;
  };
  content?: string | null;
  seo_data?: {
    meta_title?: string | null;
    meta_keyword?: string | null;
    meta_description?: string | null;
    canonical_url?: string | null;
  };
  faqs?: {
    id: number;
    question: string;
    answer: string;
  }[];
};

function getProjectCategories(categories?: unknown): ProjectCategory[] {
  if (!Array.isArray(categories)) return [];
  return categories.filter((item): item is ProjectCategory =>
    Boolean(item?.name?.trim() && item?.slug?.trim()),
  );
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

async function getProjectListingPageData(
  projectSlug: string | undefined,
  categorySlug: string | undefined,
): Promise<ProjectListingPageData | null> {
  if (!projectSlug || !categorySlug) return null;

  try {
    const params = new URLSearchParams({
      project_slug: projectSlug,
      category_slug: categorySlug,
    });

    const res = await CachedFetchAr<{ data?: ProjectListingPageData[] }>(
      `project-listing?${params.toString()}`,
      300,
    );

    return res?.data?.[0] || null;
  } catch {
    return null;
  }
}

function getPropertiesQuery(projectSlug: string, categorySlug: string): string {
  const params = new URLSearchParams({
    project_slug: projectSlug,
    category_slug: categorySlug,
  });

  return `properties?${params.toString()}`;
}

async function getInitialProperties(queryBase: string) {
  const fallbackQueries = [
    `${queryBase}&per_page=9`,
    "properties?per_page=9",
  ];

  for (const query of fallbackQueries) {
    try {
      const res = await CachedFetchAr<IPropertyResponse>(query, 0);
      if (res?.data) {
        return {
          properties: res.data,
          hasMoreProperties: res.meta?.current_page < res.meta?.last_page,
          queryBase: query.replace(/([?&])per_page=\d+&?/, "$1").replace(/[?&]$/, ""),
        };
      }
    } catch {
      // The exact project/category listings API is pending, so keep a safe fallback.
    }
  }

  return {
    properties: [],
    hasMoreProperties: false,
    queryBase,
  };
}

function titleCaseFromSlug(value: string) {
  return value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

interface PageProps {
  params: Promise<{ slug: string; category: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug, category } = await params;
  const project = await getProjectData(slug);
  const categories = getProjectCategories(project?.categories);
  const activeCategory = categories.find(
    (item: ProjectCategory) => item.slug === category,
  );
  if (!project || !activeCategory) notFound();
  const projectName = project.project_name || titleCaseFromSlug(slug);
  const categoryName = activeCategory.name;
  const listingPageData = await getProjectListingPageData(
    slug,
    category,
  );
  const seo = listingPageData?.seo_data;
  const canonicalUrl =
    seo?.canonical_url ||
    `${process.env.NEXT_PUBLIC_AR_BASE_URL}/projects/${slug}/${category}`;

  return {
    title: seo?.meta_title || `${categoryName} in ${projectName} | APIL Properties`,
    description:
      seo?.meta_description ||
      `تصفح عقارات ${categoryName} في مشروع ${projectName}.`,
    keywords:
      seo?.meta_keyword || `${categoryName}، ${projectName}، عقارات دبي`,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: canonicalUrl,
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/projects/${slug}/${category}`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/projects/${slug}/${category}`,
      },
    },
  };
}

export default async function ProjectCategoryPage({ params }: PageProps) {
  const { slug, category } = await params;
  const project = await getProjectData(slug);

  if (!project) {
    notFound();
  }

  const categories = getProjectCategories(project.categories);
  const activeCategory = categories.find(
    (item: ProjectCategory) => item.slug === category,
  );

  if (!activeCategory) {
    notFound();
  }

  const projectName = project.project_name || titleCaseFromSlug(slug);
  const queryBase = getPropertiesQuery(slug, category);
  const [
    {
      properties,
      hasMoreProperties,
      queryBase: listQueryBase,
    },
    listingPageData,
  ] =
    await Promise.all([
      getInitialProperties(queryBase),
      getProjectListingPageData(slug, category),
    ]);
  const breadcrumbItems = [
    {
      href: "/ar",
      label: "الرئيسية",
    },
    {
      href: "/ar/projects",
      label: "المشاريع",
    },
    {
      href: `/ar/projects/${slug}`,
      label: projectName,
    },
    {
      href: `/ar/projects/${slug}/${category}`,
      label: activeCategory.name,
    },
  ];

  return (
    <main className="pb-10">
      <div className="custom-container">
        <div className="mb-2 mt-6 border-t border-gray-300" />

        <Breadcrumbs
          items={breadcrumbItems}
          schemaId={`${slug}-${category}-breadcrumb-schema`}
          schemaUrl={buildCanonicalUrl(`/ar/projects/${slug}/${category}`)}
        >
          <>
            <div className="hidden items-center gap-8 py-4 pb-8 lg:flex">
              <Link
                className="flex items-center text-black hover:text-gray-700"
                href={`/ar/projects/${slug}`}
              >
                <ChevronRight className="mr-1 h-4 w-4" />
                <span className="text-[12px] font-normal">العودة إلى المشروع</span>
              </Link>

              <nav className="flex flex-wrap items-center text-[12px] text-gray-500">
                {breadcrumbItems.map((item, index) => (
                  <div key={item.href} className="flex items-center">
                    <Link href={item.href} className="text-gray-500 hover:text-gray-700">
                      {item.label}
                    </Link>
                    {index < breadcrumbItems.length - 1 && (
                      <ChevronLeft className="mx-1 h-3 w-3 text-gray-400" />
                    )}
                  </div>
                ))}
              </nav>
            </div>

            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 py-4 text-[12px] text-gray-500 lg:hidden"
            >
              {breadcrumbItems.map((item, index) => (
                <div key={item.href} className="flex items-center gap-2">
                  <Link href={item.href} className="hover:text-gray-700">
                    {item.label}
                  </Link>
                  {index < breadcrumbItems.length - 1 && <span>/</span>}
                </div>
              ))}
            </nav>
          </>
        </Breadcrumbs>

        <PropertyList
          initialProperties={properties}
          initialHasMoreProperties={hasMoreProperties}
          queryBase={
            listQueryBase.includes("per_page")
              ? listQueryBase
              : `${listQueryBase}${listQueryBase.includes("?") ? "&" : "?"}per_page=9`
          }
        />

        {listingPageData?.content && (
          <section className="border-t border-gray-200 py-10 md:py-14">
            <div
              className="rich-editor-content prose max-w-none text-base leading-7 text-[#333333]"
              dangerouslySetInnerHTML={{ __html: listingPageData.content }}
            />
          </section>
        )}

        {listingPageData?.faqs && listingPageData.faqs.length > 0 && (
          <section className="pb-10">
            <FAQ faqDataList={listingPageData.faqs} />
          </section>
        )}
      </div>
    </main>
  );
}
