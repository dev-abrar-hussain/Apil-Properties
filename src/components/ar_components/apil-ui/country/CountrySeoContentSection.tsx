import Image from "next/image";
import type { CountrySeoBlock } from "@/data/ar/countries";
import type { CountryContentBlock } from "@/utils/countryPageFetch";
import { BlogChartsSection } from "@/ar_components/apil-ui/charts";
import {
  decodeHtmlContentEntities,
  decodeHtmlEntities,
} from "@/utils/htmlEntities";

interface CountrySeoContentSectionProps {
  blocks?: CountrySeoBlock[];
  htmlContent?: string;
  contentBlocks?: CountryContentBlock[];
}

export default function CountrySeoContentSection({
  blocks,
  htmlContent,
  contentBlocks,
}: CountrySeoContentSectionProps) {
  if (contentBlocks?.length) {
    return (
      <section className="custom-container px-4 py-10 md:py-16">
        <div className="flex flex-col gap-10">
          {contentBlocks.map((block, index) => (
            <article key={index} className="w-full">
              {block.chartMaster ? (
                <BlogChartsSection
                  chartMasterData={block.chartMaster}
                  charts={(block.chartMaster as any).charts || (block.chartMaster as any).slugs}
                />
              ) : null}
              {block.content ? (
                <div
                  className="rich-editor-content"
                  dangerouslySetInnerHTML={{
                    __html: decodeHtmlContentEntities(block.content),
                  }}
                />
              ) : null}
              {block.image && (
                <div className="relative mt-4 aspect-[16/9] w-full max-w-[800px] overflow-hidden rounded-xl">
                  <Image
                    src={block.image}
                    alt={decodeHtmlEntities(block.imageAlt || "")}
                    fill
                    sizes="(max-width: 768px) 100vw, 800px"
                    className="object-contain object-left"
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (htmlContent) {
    return (
      <section className="custom-container px-4 py-10 md:py-16">
        <article
          className="rich-editor-content w-full"
          dangerouslySetInnerHTML={{
            __html: decodeHtmlContentEntities(htmlContent),
          }}
        />
      </section>
    );
  }

  if (!blocks?.length) return null;

  return (
    <section className="custom-container px-4 py-10 md:py-16">
      <article className="w-full">
        {blocks.map((block) => (
          <div key={block.title} className="mb-8 last:mb-0">
            <h2 className="text-[26px] font-bold leading-[34px] text-black md:text-[40px] md:leading-[48px]">
              {decodeHtmlEntities(block.title)}
            </h2>
            <p className="mt-4 text-[16px] leading-[28px] text-text md:text-[18px] md:leading-[30px]">
              {decodeHtmlEntities(block.body)}
            </p>
          </div>
        ))}
      </article>
    </section>
  );
}
