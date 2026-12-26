import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";
// components/WebPageSchema.tsx

interface WebPageSchemaProps {
  name: string;
  description: string;
  url: string;
  image: string;
}

const WebPageSchema: React.FC<WebPageSchemaProps> = ({
  name,
  description,
  url,
  image,
}) => {
  const sanitize = (htmlOrText: string) => {
    if (!htmlOrText) return "";

    return htmlOrText
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  };
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: name,
    description: sanitize(description),
    url: url,
    image: image,
  };

  return <SchemaScript schema={schemaMarkup} />;
};

export default WebPageSchema;
