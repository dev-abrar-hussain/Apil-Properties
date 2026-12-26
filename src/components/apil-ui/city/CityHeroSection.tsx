import Image from "next/image";
import { decodeHtmlEntities } from "@/utils/htmlEntities";

interface CityHeroSectionProps {
  title: string;
  tagline: string;
  image: string;
  imageAlt: string;
}

export default function CityHeroSection({
  title,
  tagline,
  image,
  imageAlt,
}: CityHeroSectionProps) {
  const cleanTitle = decodeHtmlEntities(title);
  const cleanTagline = decodeHtmlEntities(tagline);
  const cleanImageAlt = decodeHtmlEntities(imageAlt);

  return (
    <section className="custom-container px-4 pt-4 md:pt-6">
      <div className="relative overflow-hidden rounded-[20px] bg-secondary shadow-[0px_12px_30px_#00000024]">
        <div className="relative min-h-[300px] md:min-h-[360px]">
          <Image
            src={image}
            alt={cleanImageAlt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1400px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/92 via-secondary/55 to-secondary/12" />

          <div className="relative z-10 flex min-h-[300px] w-full flex-col justify-center px-5 pb-20 pt-10 text-white md:min-h-[360px] md:px-10 md:pb-24 md:pt-12">
            <div className="w-full md:max-w-[65%] xl:max-w-[62%]">
              <h1 className="break-words text-[34px] font-bold leading-[42px] md:text-[52px] md:leading-[60px]">
                {cleanTitle}
              </h1>
              {cleanTagline ? (
                <p className="mt-3 text-[18px] font-semibold leading-[28px] text-white/92 md:text-[24px] md:leading-[34px]">
                  {cleanTagline}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
