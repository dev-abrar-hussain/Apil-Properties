import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CachedFetchAr } from "@/utils/fetchAr";
import AgentCard from "@/ar_components/property/Agentcard";
import ButtonCta from "@/ar_components/inquiry/popups/ButtonCta";
import PropertyInquiryForm from "@/ar_components/inquiry/PropertyInquiryForm";
import type { IContactUsResponse } from "@/types/contactUs";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/ar_components/apil-ui/seo/Breadcrumbs";
import ProjectSubPageSchema from "../../../schema/ProjectSubPageSchema";
import MasterPlanPreview from "./MasterPlanPreview";
import { buildLanguageAlternates } from "@/utils/commonListingContent";

const imgBase = process.env.NEXT_PUBLIC_IMG_URL || "";
const domainBase =
  process.env.NEXT_PUBLIC_AR_BASE_URL ||
  `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL || "https://www.apilproperties.com"}/ar`;

interface MasterPlanApiResponse {
  id?: number;
  project?: {
    name?: string;
    developer?: string;
    community_area?: string;
  };
  hero_sections?: {
    tagline?: string;
  };
  section?: {
    image?: string;
    title?: string;
    image_alt?: string;
    description?: string;
  };
  seo_data?: {
    meta_title?: string;
    meta_keyword?: string;
    canonical_url?: string | null;
    meta_description?: string;
  };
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

async function getMasterPlanData(
  slug: string,
): Promise<MasterPlanApiResponse | null> {
  try {
    const res = await CachedFetchAr<
      MasterPlanApiResponse |
      MasterPlanApiResponse[] |
      { data?: MasterPlanApiResponse | MasterPlanApiResponse[] }
    >(
      `projects/${slug}/master-plan`,
      3600,
    );

    const responseWithData = res as { data?: MasterPlanApiResponse | MasterPlanApiResponse[] };
    const responseData = responseWithData?.data;
    const normalized = Array.isArray(res)
      ? res[0]
      : Array.isArray(responseData)
        ? responseData[0]
        : responseData || (res as MasterPlanApiResponse);

    return normalized || null;
  } catch {
    return null;
  }
}

const stripHtml = (value: string) =>
  value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [project, masterPlan] = await Promise.all([
    getProjectData(slug),
    getMasterPlanData(slug),
  ]);

  if (!project) {
    return {
      title: "المخطط الرئيسي غير موجود",
      description: "تعذر العثور على صفحة المخطط الرئيسي المطلوبة.",
    };
  }

  const projectName =
    masterPlan?.project?.name || project.project_name || "المشروع";
  const description = stripHtml(
    masterPlan?.section?.description ||
      project.master_plan?.description ||
      project.overview?.description ||
      `استكشف المخطط الرئيسي لمشروع ${projectName}.`,
  ).slice(0, 160);

  return {
    title:
      masterPlan?.seo_data?.meta_title ||
      `${projectName} المخطط الرئيسي | APIL Properties`,
    description,
    alternates: {
      canonical:
        masterPlan?.seo_data?.canonical_url ||
        `${process.env.NEXT_PUBLIC_AR_BASE_URL}/projects/${slug}/master-plan`,
      languages: buildLanguageAlternates(`/ar/projects/${slug}/master-plan`),
    },
  };
}

export default async function ProjectMasterPlanPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, masterPlan, contactUsRes] = await Promise.all([
    getProjectData(slug),
    getMasterPlanData(slug),
    CachedFetchAr<IContactUsResponse>("contact-us", 0).catch(() => null),
  ]);

  if (!project || !masterPlan) {
    notFound();
  }

  const contactUs = contactUsRes?.data?.[0];
  const projectName =
    masterPlan.project?.name || project.project_name || "غير متوفر";
  const devName =
    masterPlan.project?.developer ||
    project.developer?.name ||
    "غير متوفر";
  const communityName =
    masterPlan.project?.community_area ||
    project.community_area?.name ||
    "دبي";
  const masterPlanTitle = masterPlan.section?.title || "المخطط الرئيسي";
  const masterPlanDesc = masterPlan.section?.description || "";
  const masterPlanPlainDescription = stripHtml(masterPlanDesc);
  const masterPlanImage = masterPlan.section?.image
    ? `${imgBase}/${String(masterPlan.section.image).replace(/^\/+/, "")}`
    : "/assets/images/master-plan.webp";
  const masterPlanAlt =
    masterPlan.section?.image_alt || `المخطط الرئيسي لمشروع ${projectName}`;
  const heroTagline =
    masterPlan.hero_sections?.tagline ||
    "APIL Properties | تخطيط المجتمع والمساحات الخضراء وتفاصيل المشروع";

  // Project sub-page schema values for Master Plan JSON-LD.
  const projectUrl = `${domainBase}/projects/${slug}`;
  const masterPlanSchema = {
    name: `${projectName} المخطط الرئيسي | APIL Properties`,
    description: masterPlanPlainDescription,
    url: `${projectUrl}/master-plan`,
    projectName,
    projectUrl,
  };

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "الرئيسية", href: "/ar" },
    { label: "المشاريع", href: "/ar/projects" },
    { label: projectName, href: `/ar/projects/${slug}` },
    { label: "المخطط الرئيسي", href: `/ar/projects/${slug}/master-plan` },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <ProjectSubPageSchema
        name={masterPlanSchema.name}
        description={masterPlanSchema.description}
        url={masterPlanSchema.url}
        projectName={masterPlanSchema.projectName}
        projectUrl={masterPlanSchema.projectUrl}
      />
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="project-master-plan-breadcrumb-schema"
        schemaUrl={masterPlanSchema.url}
      />
      <div className="bg-white shadow-md overflow-hidden">
        <div className="relative h-[360px] md:h-[360px]">
          <Image
            src="/assets/images/Group 43213.png"
            alt="خلفية عنوان المخطط الرئيسي"
            className="absolute inset-0 h-full w-full object-cover"
            width={1400}
            height={300}
            priority
            fetchPriority="high"
            sizes="100vw"
            quality={65}
          />
          <div className="custom-container relative z-10 flex h-full flex-col justify-center">
            <div className="max-w-[900px] pt-1 md:pt-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85 md:text-sm md:tracking-[0.22em]">
                {devName} • {communityName}
              </p>
              <h1 className="mt-3 max-w-[340px] text-[23px] leading-[31px] font-bold text-white md:max-w-none md:text-[40px] md:leading-[48px]">
                {projectName} - المخطط الرئيسي
              </h1>
              <p className="max-w-[320px] pt-3 text-[13px] leading-6 text-white/90 md:max-w-none md:py-[10px] md:text-base">
                {heroTagline}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="custom-container relative mt-[-34px] pb-8 md:mt-[-72px] md:pb-12">
        <div className="flex flex-wrap lg:flex-nowrap gap-7">
          <main className="w-full lg:w-[68%] space-y-8">
            <section className="rounded-[28px] border border-slate-200 bg-white p-5 md:p-8 shadow-sm">
              <div className="mb-6">
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">
                  المخطط الرئيسي
                </p>
                <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <h2 className="text-[22px] leading-[32px] font-bold text-slate-900 md:text-3xl">
                    {masterPlanTitle}
                  </h2>
                  <ButtonCta
                    btn_text="حمّل البروشور"
                    btn_class="inline-flex w-fit items-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
                    form_title={`احصل على تفاصيل المخطط الرئيسي الكاملة لـ ${projectName}`}
                    source={`Project Master Plan CTA - ${projectName}`}
                  />
                </div>
              </div>

              {masterPlanDesc ? (
                <div
                  className="rich-editor-content mb-8 text-base leading-8 text-slate-600"
                  dangerouslySetInnerHTML={{ __html: masterPlanDesc }}
                />
              ) : (
                <p className="mb-8 text-base leading-8 text-slate-600">
                  اكتشف كيف تم تخطيط {projectName} داخل المجتمع، من المساحات
                  الخضراء المفتوحة وحركة التنقل الداخلية إلى توزيع الوحدات
                  السكنية والمرافق العصرية.
                </p>
              )}

              <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 bg-[#113564] px-5 py-4">
                  <h3 className="text-lg font-semibold text-white">
                    المخطط الرئيسي للمجتمع
                  </h3>
                </div>
                <div className="p-4 md:p-5">
                  <MasterPlanPreview
                    src={masterPlanImage}
                    alt={masterPlanAlt}
                  />

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={`/ar/projects/${slug}`}
                      className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
                    >
                      العودة إلى المشروع
                    </Link>
                   
                  </div>
                </div>
              </div>
            </section>
          </main>

          <aside className="w-full lg:w-[30%] mb-10">
            <AgentCard
              agentData={{
                id: project.agent?.id || 1,
                name: "Khalid Khan",
                phone_number: contactUs?.phone_number || "+971585112282",
                email: contactUs?.email || "inquiry@apilproperties.com",
                image:
                  project.agent?.image ||
                  "agents/2025/04/Agentimg-01_1745070332.jpg",
                whatsapp_number: contactUs?.whatsapp_number || "+971585112282",
              }}
            />

            <div className="sticky top-2 mt-6 sm:mx-4">
              <PropertyInquiryForm
                source={`Project Master Plan - ${projectName}`}
                propertyId={project.id || 0}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
