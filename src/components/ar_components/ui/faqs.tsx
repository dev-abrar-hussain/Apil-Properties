"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { IFaq } from "@/types/common";
import t from "@/utils/translate";
import { FAQPageSchema } from "@/components/ar_components/apil-ui/structured-data";

interface FaqProps {
  faqDataList?: IFaq[];
  schemaId?: string;
}

const FAQ: React.FC<FaqProps> = ({ faqDataList, schemaId }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <FAQPageSchema
        id="ar-faq-schema"
        schemaId={schemaId}
        faqs={faqDataList || []}
      />

      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center w-full mb-4">
          <div className="relative flex items-center justify-center gap-4">
            <Image
              alt="faq background image"
              src="/assets/images/Group 28228.png"
              className="h-[40px] w-auto"
              width={280}
              height={30}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <h2 className="text-[#FF9900] text-base font-semibold">
                {t("explore_city_detail.faq_section_title")}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ List */}
      <div className="space-y-4">
        {faqDataList?.map((item, index) => {
          const isOpen = openIndex === index;
          const answerId = `faq-answer-${item.id}`;

          return (
            <div key={item.id} className="border-b border-gray-300">
              <button
                aria-controls={answerId}
                aria-expanded={isOpen}
                className="flex justify-between items-center w-full py-4 text-left font-medium text-lg focus:outline-none"
                onClick={() => handleToggle(index)}
              >
                <div className="flex items-center gap-2">
                  <h3 className="text-black text-lg font-bold">
                    {item.question}
                  </h3>
                </div>
                <span className="text-gray-500">
                  {isOpen ? (
                    <svg
                      className="w-5 h-5"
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
                      className="w-5 h-5"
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
                    className="py-2 text-gray-600 text-base"
                    dangerouslySetInnerHTML={{ __html: item.answer }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FAQ;
