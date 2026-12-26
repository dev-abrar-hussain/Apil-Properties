import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";

interface ProjectSubPageSchemaProps {
  name: string;
  description: string;
  url: string;
  projectName: string;
  projectUrl: string;
}

const normalizeUrl = (url: string) => url.replace(/\/+$/, "");

const sanitize = (value: string) =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const ProjectSubPageSchema: React.FC<ProjectSubPageSchemaProps> = ({
  name,
  description,
  url,
  projectName,
  projectUrl,
}) => {
  const pageUrl = normalizeUrl(url);
  const parentProjectUrl = normalizeUrl(projectUrl);

  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}/#webpage`,
    url: pageUrl,
    name,
    description: sanitize(description),
    isPartOf: {
      "@id": `${parentProjectUrl}/#webpage`,
    },
    about: {
      "@type": "Place",
      "@id": `${parentProjectUrl}/#project`,
      name: projectName,
    },
  };

  return <SchemaScript schema={schemaMarkup} />;
};

export default ProjectSubPageSchema;
