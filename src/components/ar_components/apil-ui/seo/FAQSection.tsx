"use client";

import Image from "next/image";
import { useState } from "react";
import { FAQPageSchema } from "../structured-data";
import {
  decodeHtmlContentEntities,
  decodeHtmlEntities,
} from "@/utils/htmlEntities";

export interface FAQItem {
  id: number | string;
  question: string;
  answer: string;
}

interface FAQSectionProps {
  title?: string;
  faqs: FAQItem[];
  schemaId?: string;
  schemaUrl?: string;
}

function sanitizeAnswer(answer: string) {
  const sanitizedAnswer = decodeHtmlContentEntities(answer)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const firstCharacter = sanitizedAnswer.charAt(0);
  const lastCharacter = sanitizedAnswer.charAt(sanitizedAnswer.length - 1);
  const hasWrappingQuotes =
    (firstCharacter === '"' && lastCharacter === '"') ||
    (firstCharacter === "“" && lastCharacter === "”");

  return hasWrappingQuotes
    ? sanitizedAnswer.slice(1, -1).trim()
    : sanitizedAnswer;
}

export default function FAQSection({
  faqs,
  schemaId = "faq-schema",
  schemaUrl,
}: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const normalizedFaqs = faqs
    .map((faq) => ({
      ...faq,
      question: decodeHtmlEntities(faq.question).trim(),
      answer: decodeHtmlContentEntities(faq.answer).trim(),
    }))
    .filter((faq) => faq.question && sanitizeAnswer(faq.answer));

  if (!normalizedFaqs.length) {
    return null;
  }

  const schemaFaqs = normalizedFaqs.map((faq) => ({
    question: faq.question,
    answer: sanitizeAnswer(faq.answer),
  }));

  return (
    <section className="custom-container px-4 py-10 md:py-16">
      <FAQPageSchema
        id={schemaId}
        schemaId={schemaUrl ? `${schemaUrl}#faq` : undefined}
        faqs={schemaFaqs}
      />

      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <div className="mb-4 flex w-full items-center justify-center">
            <div className="relative flex items-center justify-center gap-4">
              <Image
                alt="خلفية الأسئلة الشائعة"
                src="/assets/images/Group 28228.png"
                className="h-[40px] w-auto"
                width={280}
                height={30}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <h2 className="text-base font-semibold text-primary">
                  الأسئلة الشائعة
                </h2>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {normalizedFaqs.map((item, index) => {
            const isOpen = openIndex === index;
            const answerId = `${schemaId}-${item.id}-answer`;

            return (
              <div key={item.id} className="border-b border-gray-300">
                <button
                  aria-controls={answerId}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-lg font-medium focus:outline-none"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  type="button"
                >
                  <h3 className="text-lg font-bold text-black">
                    {item.question}
                  </h3>
                  <span className="text-gray-500">
                    {isOpen ? (
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M20 12H4"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                    )}
                  </span>
                </button>
                <div
                  id={answerId}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div
                      className="rich-editor-content pb-4 text-base leading-[26px] text-gray-600 [&_a]:text-[#e7632b] [&_a:hover]:underline"
                      dangerouslySetInnerHTML={{ __html: item.answer }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
