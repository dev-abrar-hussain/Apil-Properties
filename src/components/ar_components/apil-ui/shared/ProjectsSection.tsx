import CountryProjectCard from "../country/CountryProjectCard";
import SectionHeader from "./SectionHeader";
import { prefixArabicPath } from "@/utils/arabicRoutes";

interface ProjectsSectionProps {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  toolbarLabel?: string;
  projects: any[];
}

function getCleanTitle(title: string) {
  if (
    !title ||
    title === "Featured Off-Plan Projects" ||
    title === "Off-Plan Projects" ||
    title.toLowerCase().includes("off-plan")
  ) {
    return "مشاريع مميزة على الخارطة";
  }
  return title;
}

function getCleanActionLabel(label?: string) {
  if (!label) return undefined;
  return label.replace(/عرض كل المشاريع في عقارات للبيع في\s*/g, "عرض كل المشاريع في ");
}

export default function ProjectsSection({
  title,
  actionLabel,
  actionHref,
  toolbarLabel,
  projects,
}: ProjectsSectionProps) {
  if (!projects.length) return null;

  const cleanTitle = getCleanTitle(title);
  const cleanActionLabel = getCleanActionLabel(actionLabel);
  const resolvedActionHref = actionHref ? prefixArabicPath(actionHref) : undefined;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      {toolbarLabel ? (
        <div className="mb-5 flex flex-col gap-3 md:mb-6 md:flex-row md:items-center md:justify-between">
          <SectionHeader title={cleanTitle} />
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#DFDFDF] bg-white px-4 text-sm font-semibold text-secondary shadow-sm transition hover:border-primary hover:text-primary"
          >
            {toolbarLabel}
          </button>
        </div>
      ) : (
        <SectionHeader
          title={cleanTitle}
          actionLabel={cleanActionLabel}
          actionHref={resolvedActionHref}
        />
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {projects.map((project) => (
          <CountryProjectCard
            key={project.slug || project.id}
            project={project}
          />
        ))}
      </div>
    </section>
  );
}
