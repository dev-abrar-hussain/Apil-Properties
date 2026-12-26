import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";
// components/FAQSchema.tsx

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

interface FAQSchemaProps {
  faqs: FAQItem[];
}

const FAQSchema: React.FC<FAQSchemaProps> = ({ faqs }) => {
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return <SchemaScript schema={schemaMarkup} />;
};

export default FAQSchema;
