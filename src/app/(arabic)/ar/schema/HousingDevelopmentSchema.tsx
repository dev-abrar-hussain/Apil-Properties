import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";
interface HousingDevelopmentSchemaProps {
  name: string;
  webPageName?: string;
  url: string;
  description: string;
  webPageDescription?: string;
  image: string;
  addressLocality: string;
  addressRegion: string;
  addressCountry: string;
  priceCurrency: string;
  price?: string | number;
  sellerIdUrl: string;
}

const IMG_BASE_URL = process.env.NEXT_PUBLIC_IMG_URL || "";

const resolveImageUrl = (image: string): string => {
  if (!image) return image;
  if (/^https?:\/\//i.test(image)) return image;
  if (!IMG_BASE_URL) return image;
  const base = IMG_BASE_URL.replace(/\/+$/, "");
  const path = image.replace(/^\/+/, "");
  return `${base}/${path}`;
};

const normalizeUrl = (url: string): string => {
  if (!url) return url;
  const [withoutHash, hash = ""] = url.split("#");
  const [withoutQuery, query = ""] = withoutHash.split("?");
  const cleanPath =
    withoutQuery !== "/" && withoutQuery !== "/ar" && withoutQuery.endsWith("/")
      ? withoutQuery.replace(/\/+$/, "")
      : withoutQuery;
  return `${cleanPath}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
};

const getSchemaPrice = (price?: string | number): string | undefined => {
  if (price === null || price === undefined) return undefined;
  const value = String(price).trim();
  if (!value) return undefined;
  return /\d/.test(value) ? value : undefined;
};

const HousingDevelopmentSchema: React.FC<HousingDevelopmentSchemaProps> = ({
  name,
  webPageName,
  url,
  description,
  webPageDescription,
  image,
  addressLocality,
  addressRegion,
  addressCountry,
  priceCurrency,
  price,
  sellerIdUrl,
}) => {
  const normalizedUrl = normalizeUrl(url);
  const webpageId = `${normalizedUrl}#webpage`;
  const residenceId = `${normalizedUrl}#residence`;
  const offerId = `${normalizedUrl}#offer`;
  const schemaPrice = getSchemaPrice(price);
  const organizationId = sellerIdUrl;
  const websiteId = organizationId.replace(/#organization$/i, "#website");
  const residenceDescription = safeSchemaFirstSentence(description);
  const pageDescription = safeSchemaFirstSentence(
    webPageDescription || description,
  );

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": webpageId,
    url: normalizedUrl,
    name: webPageName || name,
    description: pageDescription || undefined,
    isPartOf: {
      "@id": websiteId,
    },
    about: {
      "@id": residenceId,
    },
    mainEntity: {
      "@id": residenceId,
    },
    breadcrumb: {
      "@id": `${normalizedUrl}#breadcrumb`,
    },
    publisher: {
      "@id": organizationId,
    },
  };

  const schemaMarkup = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Residence",
        "@id": residenceId,
        name,
        description: residenceDescription || undefined,
        image: resolveImageUrl(image),
        address: {
          "@type": "PostalAddress",
          addressLocality,
          addressRegion,
          addressCountry,
        },
      },
      {
        "@type": "Offer",
        "@id": offerId,
        url: normalizedUrl,
        ...(schemaPrice ? { price: schemaPrice } : {}),
        priceCurrency,
        availability: "https://schema.org/PreOrder",
        itemOffered: {
          "@id": residenceId,
        },
        seller: {
          "@id": sellerIdUrl,
        },
      },
    ],
  };

  return (
    <>
      <SchemaScript schema={webPageSchema} />
      <SchemaScript schema={schemaMarkup} />
    </>
  );
};

export default HousingDevelopmentSchema;
