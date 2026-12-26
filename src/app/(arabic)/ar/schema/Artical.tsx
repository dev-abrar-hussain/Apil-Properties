import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";
// components/BlogSchema.tsx

interface Image {
  url: string;
  width: number;
  height: number;
}

interface BlogSchemaProps {
  url: string;
  headline: string;
  datePublished: string;
  dateModified: string;
  description: string;
  image: Image;
}

const BlogSchema: React.FC<BlogSchemaProps> = ({
  url,
  headline,
  datePublished,
  dateModified,
  description,
  image,
}) => {
  const pageUrl = url.replace(/\/+$/, "");
  const blogPostingId = `${pageUrl}/#blogposting`;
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
    "@type": "BlogPosting",
    "@id": blogPostingId,
    url: pageUrl,
    headline,
    description: sanitize(description),
    datePublished,
    dateModified,
    inLanguage: "ar",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    image: {
      "@type": "ImageObject",
      url: image.url,
      width: image.width,
      height: image.height,
    },
    author: {
      "@id": "https://www.apilproperties.com/team/adil-raza-khan#person",
    },
    publisher: {
      "@type": "Organization",
      "@id": "https://www.apilproperties.com/#organization",
      name: "APIL Properties",
      logo: {
        "@type": "ImageObject",
        url: "https://www.apilproperties.com/assets/images/apil-logo.png",
        width: 1024,
        height: 361,
      },
    },
  };

  return <SchemaScript schema={schemaMarkup} />;
};

export default BlogSchema;
