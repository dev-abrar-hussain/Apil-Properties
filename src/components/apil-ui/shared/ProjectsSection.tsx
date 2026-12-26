import CountryProjectCard from "../country/CountryProjectCard";
import SectionHeader from "./SectionHeader";

interface ProjectsSectionProps {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  toolbarLabel?: string;
  projects: any[];
}

export default function ProjectsSection({
  title,
  actionLabel,
  actionHref,
  toolbarLabel,
  projects,
}: ProjectsSectionProps) {
  if (!projects.length) return null;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      {toolbarLabel ? (
        <div className="mb-5 flex flex-col gap-3 md:mb-6 md:flex-row md:items-center md:justify-between">
          <SectionHeader title={title} />
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#DFDFDF] bg-white px-4 text-sm font-semibold text-secondary shadow-sm transition hover:border-primary hover:text-primary"
          >
            {toolbarLabel}
          </button>
        </div>
      ) : (
        <SectionHeader
          title={title}
          actionLabel={actionLabel}
          actionHref={actionHref}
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
