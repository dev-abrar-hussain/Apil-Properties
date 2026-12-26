import SchemaScript from "./SchemaScript";
import {
  decodeHtmlContentEntities,
  decodeHtmlEntities,
} from "@/utils/htmlEntities";

export interface FAQPageSchemaItem {
  question: string;
  answer: string;
}

export interface FAQPageSchemaProps {
  faqs: FAQPageSchemaItem[];
  schemaId?: string;
  id?: string;
}

function stripHtml(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripWrappingQuotes(value: string) {
  const firstCharacter = value.charAt(0);
  const lastCharacter = value.charAt(value.length - 1);
  const hasWrappingQuotes =
    (firstCharacter === '"' && lastCharacter === '"') ||
    (firstCharacter === "“" && lastCharacter === "”");

  return hasWrappingQuotes ? value.slice(1, -1).trim() : value;
}

export default function FAQPageSchema({
  faqs,
  schemaId,
  id,
}: FAQPageSchemaProps) {
  const validFaqs = faqs
    .map((faq) => ({
      question: stripHtml(decodeHtmlEntities(faq.question)),
      answer: stripWrappingQuotes(
        stripHtml(decodeHtmlContentEntities(faq.answer)),
      ),
    }))
    .filter((faq) => faq.question && faq.answer);

  if (!validFaqs.length) return null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": schemaId,
    mainEntity: validFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return <SchemaScript id={id} schema={schema} />;
}
