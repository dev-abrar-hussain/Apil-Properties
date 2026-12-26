import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CachedFetch } from "@/utils/fetch";
import AgentCard from "@/en_components/property/Agentcard";
import ButtonCta from "@/en_components/inquiry/popups/ButtonCta";
import PropertyInquiryForm from "@/en_components/inquiry/PropertyInquiryForm";
import type { IContactUsResponse } from "@/types/contactUs";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import ProjectSubPageSchema from "../../../schema/ProjectSubPageSchema";
import { buildLanguageAlternates } from "@/utils/commonListingContent";

const domainBase =
  process.env.NEXT_PUBLIC_DOMAIN_BASE_URL || "https://www.apilproperties.com";

interface PaymentPlanApiResponse {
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
    title?: string;
    description?: string;
    installments?: Array<{
      payment?: string;
      milestone?: string;
      installment?: string;
    }>;
    payment_ratio?: string;
    starting_from?: string;
  };
  seo_data?: {
    meta_title?: string;
    meta_keyword?: string;
    canonical_url?: string | null;
    meta_description?: string;
  };
}

type PaymentPlanItem = {
  percentage?: string;
  title?: string;
  subtitle?: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getProjectData(slug: string): Promise<any | null> {
  try {
    const res = await CachedFetch<any>(`projects/${slug}`);
    if (res?.data && !res?.project_name) {
      return res.data;
    }
    return res;
  } catch {
    return null;
  }
}

async function getPaymentPlanData(
  slug: string,
): Promise<PaymentPlanApiResponse | null> {
  try {
    const res = await CachedFetch<
      PaymentPlanApiResponse |
      PaymentPlanApiResponse[] |
      { data?: PaymentPlanApiResponse | PaymentPlanApiResponse[] }
    >(`projects/${slug}/payment-plan`, 0);

    const responseWithData = res as {
      data?: PaymentPlanApiResponse | PaymentPlanApiResponse[];
    };
    const responseData = responseWithData?.data;
    const normalized = Array.isArray(res)
      ? res[0]
      : Array.isArray(responseData)
        ? responseData[0]
        : responseData || (res as PaymentPlanApiResponse);

    return normalized || null;
  } catch {
    return null;
  }
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [project, paymentPlan] = await Promise.all([
    getProjectData(slug),
    getPaymentPlanData(slug),
  ]);

  if (!project) {
    return {
      title: "Payment Plan Not Found",
      description: "The requested payment plan page could not be found.",
    };
  }

  const projectName =
    paymentPlan?.project?.name || project.project_name || "Project";
  const description = stripHtml(
    paymentPlan?.section?.description ||
      project.payment_plan?.description ||
      project.overview?.description ||
      `Explore the payment plan for ${projectName}.`,
  ).slice(0, 160);

  return {
    title:
      paymentPlan?.seo_data?.meta_title ||
      `${projectName} Payment Plan | APIL Properties`,
    description: paymentPlan?.seo_data?.meta_description || description,
    alternates: {
      canonical:
        paymentPlan?.seo_data?.canonical_url ||
        `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/projects/${slug}/payment-plan`,
      languages: buildLanguageAlternates(`/projects/${slug}/payment-plan`),
    },
  };
}

function PaymentTable({
  items,
}: {
  items: PaymentPlanItem[];
}) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-gray-500">
        Payment plan details are not available right now.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="grid grid-cols-[1.4fr_0.8fr_1.4fr] bg-[#113564] px-5 py-4 text-sm font-semibold text-white">
        <div>Installment</div>
        <div>Payment</div>
        <div>Milestone</div>
      </div>

      {items.map((item, index) => (
        <div
          key={`${item.title || "plan"}-${index}`}
          className="grid grid-cols-[1.4fr_0.8fr_1.4fr] items-start gap-4 border-t border-gray-100 px-5 py-4 text-sm md:text-base"
        >
          <div className="font-semibold text-slate-900">{item.title || `Stage ${index + 1}`}</div>
          <div className="font-bold text-primary">{item.percentage || "N/A"}</div>
          <div className="text-gray-600">{item.subtitle || "Details on request"}</div>
        </div>
      ))}
    </div>
  );
}

export default async function ProjectPaymentPlanPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, paymentPlan, contactUsRes] = await Promise.all([
    getProjectData(slug),
    getPaymentPlanData(slug),
    CachedFetch<IContactUsResponse>("contact-us", 0).catch(() => null),
  ]);

  if (!project || !paymentPlan) {
    notFound();
  }

  const contactUs = contactUsRes?.data?.[0];
  const projectName = paymentPlan.project?.name || project.project_name || "N/A";
  const devName =
    paymentPlan.project?.developer || project.developer?.name || "N/A";
  const communityName =
    paymentPlan.project?.community_area || project.community_area?.name || "Dubai";
  const startingPrice =
    paymentPlan.section?.starting_from ||
    project.top_card?.starting_price ||
    "On Request";
  const paymentPlanTitle = paymentPlan.section?.title || "Payment Plan";
  const paymentPlanDesc = paymentPlan.section?.description || "";
  const paymentPlanPlainDescription = stripHtml(paymentPlanDesc);
  const paymentPlanItems: PaymentPlanItem[] =
    paymentPlan.section?.installments?.map((item) => ({
      percentage: item.payment,
      title: item.installment,
      subtitle: item.milestone,
    })) || [];

  const paymentSummary =
    paymentPlan.section?.payment_ratio ||
    project.payment_plan?.additional_lines?.filter(Boolean).join(" ") ||
    project.top_card?.payment_ratio ||
    null;
  const heroTagline =
    paymentPlan.hero_sections?.tagline ||
    "APIL Properties | Flexible installment details and latest booking structure";

  // Project sub-page schema values for Payment Plan JSON-LD.
  const projectUrl = `${domainBase}/projects/${slug}`;
  const paymentPlanSchema = {
    name: `${projectName} Payment Plan | APIL Properties`,
    description: paymentPlanPlainDescription,
    url: `${projectUrl}/payment-plan`,
    projectName,
    projectUrl,
  };

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: projectName, href: `/projects/${slug}` },
    { label: "Payment Plan", href: `/projects/${slug}/payment-plan` },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <ProjectSubPageSchema
        name={paymentPlanSchema.name}
        description={paymentPlanSchema.description}
        url={paymentPlanSchema.url}
        projectName={paymentPlanSchema.projectName}
        projectUrl={paymentPlanSchema.projectUrl}
      />
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="project-payment-plan-breadcrumb-schema"
        schemaUrl={paymentPlanSchema.url}
      />
      <div className="bg-white shadow-md overflow-hidden">
        <div className="relative h-[360px] md:h-[360px]">
          <Image
            src="/assets/images/Group 43213.png"
            alt="Payment plan header background"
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
                {projectName} - Payment Plan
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
                  Payment Plan
                </p>
                <h2 className="mt-2 text-[22px] leading-[32px] font-bold text-slate-900 md:text-3xl">
                  {paymentPlanTitle}
                </h2>
              </div>

              <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Starting From
                  </p>
                  <p className="mt-3 text-3xl font-bold text-slate-900">{startingPrice}</p>
                </div>

                {paymentSummary && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Payment Ratio
                    </p>
                    <p className="mt-3 text-3xl font-bold text-slate-900">{paymentSummary}</p>
                  </div>
                )}

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Payment Support
                  </p>
                  
                  <div className="mt-4">
                    <ButtonCta
                      btn_text="Download Full Payment Plan"
                      btn_class="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
                      form_title={`Get the latest payment plan for ${projectName}`}
                      source={`Project Payment Plan CTA - ${projectName}`}
                    />
                  </div>
                </div>
              </div>

              {paymentPlanDesc ? (
                <div
                  className="rich-editor-content mb-8 text-base leading-8 text-slate-600"
                  dangerouslySetInnerHTML={{ __html: paymentPlanDesc }}
                />
              ) : (
                <p className="mb-8 text-base leading-8 text-slate-600">
                  Review the installment structure, booking amount, and handover
                  schedule for {projectName}. Our team can also share the latest
                  availability, brochure, and booking support.
                </p>
              )}

              <PaymentTable items={paymentPlanItems} />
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
                source={`Project Payment Plan - ${projectName}`}
                propertyId={project.id || 0}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
