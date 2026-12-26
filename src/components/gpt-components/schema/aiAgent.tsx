import SchemaScript from "@/components/apil-ui/structured-data/SchemaScript";
const StaticSchema = () => {
  const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_BASE_URL;

  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "APIL Properties AI Property Assistant",
    "operatingSystem": "Web",
    "applicationCategory": "BusinessApplication",
    "description": "AI-powered assistant using GPT to help users find luxury properties and get instant answers to real estate questions in Dubai.",
    "softwareVersion": "1.0",
    "url": `${baseUrl}/ai-agent`,
    "author": {
      "@type": "Organization",
      "name": "APIL Properties"
    },
    "featureList": [
      "Instant property search",
      "Answers about buying & investing in Dubai",
      "GPT-powered chat assistant"
    ]
  };

  return (
    <SchemaScript schema={schemaMarkup} />
  );
};

export default StaticSchema;
