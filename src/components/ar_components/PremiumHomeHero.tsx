"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { FetchAr } from "@/utils/fetchAr";

// API Response Types
interface HeroImageItem {
  title: string;
  value: string;
}

interface HeroImageData {
  id: number;
  img_url: string;
  alt: string;
  hero_name: string;
  description: string;
  url: string | null;
  items: HeroImageItem[];
}

interface HeroImageResponse {
  data: HeroImageData[];
}

// Component Slide Type
type HeroSlide = {
  id: number;
  image: string;
  alt: string;
  title: string;
  description: string;
  startingFrom: string;
  paymentPlan: string;
  cta: string;
  href: string;
};

// Fallback slide data (single slide as fallback when API fails)
const FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 1,
    image:  `${process.env.NEXT_PUBLIC_IMG_URL}/asset/image/bay_1777884717.webp`,
    alt: "Nakheel Bay Villas",
    title: "Nakheel Bay Villas",
    description:
      "مجتمع فلل فاخر على الواجهة البحرية من نخيل، يوفر أسلوب حياة شاطئيا حصريا وتصاميم عصرية ووصولا مباشرا إلى نمط دبي الساحلي المميز.",
    startingFrom: "AED 4.9M",
    paymentPlan: "80/20",
    cta: "عرض المشروع",
    href: "/ar/projects/bay-villas",
  },
];

const AUTO_PLAY_MS = 5500;

function buildImageUrl(imgUrl: string) {
  if (!imgUrl) return FALLBACK_SLIDES[0].image;
  if (/^https?:\/\//i.test(imgUrl)) return imgUrl;

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMG_URL || "";
  return `${imageBaseUrl.replace(/\/$/, "")}/${imgUrl.replace(/^\//, "")}`;
}

function toPlainText(html: string) {
  if (!html) return "";

  if (typeof window !== "undefined") {
    const document = new DOMParser().parseFromString(html, "text/html");
    return document.body.textContent?.trim() || "";
  }

  return html.replace(/<[^>]*>/g, "").trim();
}

function toArabicHref(href: string | null | undefined) {
  const cleanHref = href?.trim();

  if (!cleanHref) return "/ar/projects";
  if (/^https?:\/\//i.test(cleanHref)) return cleanHref;
  if (cleanHref.startsWith("/ar/")) return cleanHref;
  if (cleanHref === "/") return "/ar";

  return `/ar${cleanHref.startsWith("/") ? cleanHref : `/${cleanHref}`}`;
}

// Helper function to transform API data to component slide format
function transformApiDataToSlides(apiData: HeroImageData[]): HeroSlide[] {
  return apiData.map((item) => {
    // Extract starting from and payment plan from items array
    const startingFromItem = item.items.find(
      (i) =>
        i.title.toLowerCase() === "starting from" ||
        i.title.includes("السعر") ||
        i.title.includes("ابتداء"),
    );
    const paymentPlanItem = item.items.find(
      (i) =>
        i.title.toLowerCase() === "payment plan" ||
        i.title.includes("خطة") ||
        i.title.includes("الدفع"),
    );

    return {
      id: item.id,
      image: buildImageUrl(item.img_url),
      alt: item.alt || item.hero_name || "مشروع مميز في دبي",
      title: item.hero_name,
      description: toPlainText(item.description),
      startingFrom: startingFromItem?.value || "غير متوفر",
      paymentPlan: paymentPlanItem?.value || "غير متوفر",
      cta: "عرض المشروع",
      href: toArabicHref(item.url),
    };
  });
}

export default function PremiumHomeHero() {
  const [slides, setSlides] = useState<HeroSlide[]>(FALLBACK_SLIDES);
  const [activeIndex, setActiveIndex] = useState(0);

  // Fetch hero images from API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchHeroImages() {
      try {
        const response = await FetchAr<HeroImageResponse>("hero-images", {
          showProgress: false,
          signal: controller.signal,
        });

        if (response?.data?.length) {
          const transformedSlides = transformApiDataToSlides(response.data);
          setSlides(transformedSlides);
          setActiveIndex(0);
        } else {
          // If API returns empty data, use fallback
          setSlides(FALLBACK_SLIDES);
          setActiveIndex(0);
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        console.error("Error fetching Arabic hero images:", error);
        // On error, use fallback slides
        setSlides(FALLBACK_SLIDES);
        setActiveIndex(0);
      }
    }

    fetchHeroImages();

    return () => controller.abort();
  }, []);

  // Auto-play effect
  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTO_PLAY_MS);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  const activeSlide = slides[activeIndex];

  const goToSlide = (index: number) => setActiveIndex(index);
  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section className="relative overflow-hidden bg-[#071120] text-white">
      <div className="absolute inset-0 bg-[#071120]" />

      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            index === activeIndex ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={index !== activeIndex}
        >
          <Image
            src={slide.image}
            alt={slide.alt}
            fill
            priority={index === 0}
            sizes="100vw"
            quality={75}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,17,32,0)_0%,rgba(7,17,32,0.12)_34%,rgba(7,17,32,0.72)_78%,rgba(7,17,32,0.92)_100%)] md:bg-[linear-gradient(to_left,rgba(7,17,32,0.94)_0%,rgba(7,17,32,0.9)_36%,rgba(7,17,32,0.68)_54%,rgba(7,17,32,0.24)_74%,transparent_100%)]" />
          <div className="hidden md:absolute md:inset-x-0 md:bottom-0 md:block md:h-[48%] md:bg-[linear-gradient(180deg,transparent_0%,rgba(7,17,32,0.34)_100%)]" />
        </div>
      ))}

      <div className="custom-container relative z-10 flex min-h-[100svh] items-end px-4 pb-24 pt-24 md:min-h-screen md:pb-32 md:pt-28 lg:pb-36 lg:pt-32">
        <div className="max-w-[680px]">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#D8B15F] [text-shadow:0_2px_4px_rgba(0,0,0,0.85),0_0_12px_rgba(0,0,0,0.75)] md:text-sm md:[text-shadow:none]">
            مشروع مميز في دبي
          </p>

          <h2
            className="mt-3 max-w-[760px] overflow-hidden text-balance text-[34px] font-bold leading-[1.08] text-white sm:text-[42px] md:mt-4 md:whitespace-nowrap md:text-[52px] lg:text-[64px]"
            title={activeSlide.title}
          >
            {activeSlide.title}
          </h2>

          <div
            className="mt-3 max-w-[600px] overflow-hidden text-ellipsis text-[15px] leading-6 text-white/86 md:mt-4 md:text-[18px] md:leading-7"
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
            }}
          >
            {activeSlide.description}
          </div>

          <div className="mt-4 grid w-full max-w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-1 overflow-hidden rounded-[12px] border border-white/12 bg-black/20 p-1.5 backdrop-blur-md md:mt-6 md:inline-flex md:w-auto md:max-w-none md:flex-wrap md:gap-3 md:rounded-[22px] md:p-3">
            <div className="flex min-w-0 items-center gap-1.5 overflow-hidden rounded-[10px] bg-white/6 px-1.5 py-1.5 md:min-w-[180px] md:gap-3 md:rounded-[18px] md:px-4 md:py-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8B15F]/40 bg-[#D8B15F]/12 text-[#F7E7B0] md:h-11 md:w-11">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 12V7a2 2 0 0 0-2-2h-5" />
                  <path d="M14 17H9" />
                  <path d="M7 17H4a2 2 0 0 1-2-2v-5" />
                  <path d="M8 7h.01" />
                  <path d="m12 3-9 9 9 9 9-9-9-9Z" />
                </svg>
              </div>
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-white/70 md:text-[11px] md:tracking-[0.18em]">
                  يبدأ من
                </p>
                <p className="mt-0.5 text-[15px] font-bold leading-none text-white md:mt-1 md:text-[28px]">
                  {activeSlide.startingFrom}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-1.5 overflow-hidden rounded-[10px] bg-white/6 px-1.5 py-1.5 md:min-w-[220px] md:gap-3 md:rounded-[18px] md:px-4 md:py-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/22 bg-white/10 text-white md:h-11 md:w-11">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 3v18" />
                  <path d="M17 7.5a4.5 4.5 0 0 0-4.5-4.5h-1A4.5 4.5 0 0 0 7 7.5c0 2.5 2 3.5 5 4.5s5 2 5 4.5A4.5 4.5 0 0 1 12.5 21h-1A4.5 4.5 0 0 1 7 16.5" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-white/70 md:text-[11px] md:tracking-[0.18em]">
                  خطة الدفع
                </p>
                <p className="mt-0.5 max-w-full break-words text-[15px] font-bold leading-[1.05] text-white [overflow-wrap:anywhere] md:mt-1 md:text-[24px] md:leading-none">
                  {activeSlide.paymentPlan}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 md:mt-8">
            <Link
              href={activeSlide.href}
              className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-[14px] font-semibold text-white shadow-md transition hover:bg-secondary md:px-6 md:py-3 md:text-[15px]"
            >
              {activeSlide.cta}
            </Link>
            <Link
              href="/ar/projects"
              className="inline-flex items-center justify-center rounded-md border border-white/35 bg-transparent px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-white/10 md:px-6 md:py-3 md:text-[15px]"
            >
              استكشف جميع المشاريع
            </Link>
          </div>
        </div>
      </div>

      <div className="custom-container pointer-events-none absolute bottom-12 left-1/2 z-[120] w-full -translate-x-1/2 px-4 md:bottom-8">
        <div className="flex items-center justify-between gap-6">
          <div className="pointer-events-auto flex items-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`الانتقال إلى الشريحة ${index + 1}`}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all md:h-2.5 ${
                  index === activeIndex
                    ? "w-8 bg-primary md:w-10"
                    : "w-2 bg-white/45 hover:bg-white/60 md:w-2.5"
                }`}
              />
            ))}
          </div>

          <div className="pointer-events-auto flex items-center gap-3">
            <button
              type="button"
              onClick={goPrev}
              aria-label="الشريحة السابقة"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/8 text-white/85 backdrop-blur-sm transition hover:bg-white/14 hover:text-white md:h-11 md:w-11"
            >
              <svg
                className="rtl-directional-icon"
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="الشريحة التالية"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/8 text-white/85 backdrop-blur-sm transition hover:bg-white/14 hover:text-white md:h-11 md:w-11"
            >
              <svg
                className="rtl-directional-icon"
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
