"use client";

import { useState } from "react";
import Image from "next/image";
import { decodeHtmlEntities } from "@/utils/htmlEntities";
import { getAssetUrl } from "@/utils/commonListingContent";

const DEFAULT_HERO_IMAGE =
  "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80";

interface PageHeroSectionProps {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export default function PageHeroSection({
  title,
  description,
  image,
  imageAlt,
}: PageHeroSectionProps) {
  const cleanTitle = decodeHtmlEntities(title);
  const cleanDescription = decodeHtmlEntities(description);
  const cleanImageAlt = decodeHtmlEntities(imageAlt);

  const initialSrc =
    getAssetUrl(image) ||
    (image && (image.startsWith("http") || image.startsWith("/"))
      ? image
      : DEFAULT_HERO_IMAGE);

  const [imgSrc, setImgSrc] = useState(initialSrc);

  return (
    <section className="custom-container px-4 pt-4 md:pt-6">
      <div className="relative min-h-[300px] overflow-hidden rounded-[20px] bg-secondary shadow-[0px_8px_18px_#0000001F] md:min-h-[360px]">
        <Image
          src={imgSrc}
          alt={cleanImageAlt || cleanTitle}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 1400px"
          className="object-cover"
          onError={() => setImgSrc(DEFAULT_HERO_IMAGE)}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-secondary/95 via-secondary/68 to-secondary/20" />

        <div className="relative z-10 flex min-h-[300px] w-full flex-col justify-center px-5 pb-20 pt-10 text-white md:min-h-[360px] md:px-10 md:pb-24 md:pt-12">
          <div className="w-full md:max-w-[65%] xl:max-w-[62%]">
            <h1 className="break-words text-[34px] font-bold leading-[42px] md:text-[52px] md:leading-[60px]">
              {cleanTitle}
            </h1>
            {cleanDescription ? (
              <p className="mt-4 text-[15px] leading-[24px] text-white/90 md:text-[18px] md:leading-[28px]">
                {cleanDescription}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
