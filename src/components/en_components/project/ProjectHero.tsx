"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ButtonCta from "@/en_components/inquiry/popups/ButtonCta";

interface ProjectHeroProps {
  projectName: string;
  developer: string;
  location: string;
  cityName?: string;
  startingPrice: string;
  handover: string;
  paymentPlan: string;
  unitTypes: Array<string | { label: string; href?: string }>;
  videoUrl?: string;
  images: string[];
  isDldVerified?: boolean;
  onWhatsAppClick?: () => void;
}

// Separate Image Lightbox Component for better modularity
function ImageLightbox({
  isOpen,
  images,
  currentIndex,
  onClose,
  onNext,
  onPrev,
  projectName,
}: {
  isOpen: boolean;
  images: string[];
  currentIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  projectName: string;
}) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "ArrowLeft") onPrev();
    };

    const previousOverflow = document.body.style.overflow;
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose, onNext, onPrev]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative flex items-center justify-center w-full h-full"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={images[currentIndex]}
          alt={`${projectName} - Image ${currentIndex + 1}`}
          className="block max-w-[92vw] max-h-[92vh] w-auto h-auto object-contain"
        />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-all backdrop-blur-sm z-10"
          aria-label="Close lightbox"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Navigation Buttons - Only show if multiple images */}
        {images.length > 1 && (
          <>
            <button
              onClick={onPrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-all backdrop-blur-sm z-10"
              aria-label="Previous image"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <button
              onClick={onNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-all backdrop-blur-sm z-10"
              aria-label="Next image"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            {/* Image Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium">
              {currentIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Separate Project Details Card Component
function ProjectDetailsCard({
  projectName,
  developer,
  location,
  cityName,
  startingPrice,
  handover,
  unitTypes,
  isDldVerified,
  onWhatsAppClick,
}: {
  projectName: string;
  developer: string;
  location: string;
  cityName?: string;
  startingPrice: string;
  handover: string;
  unitTypes: Array<string | { label: string; href?: string }>;
  isDldVerified?: boolean;
  onWhatsAppClick: () => void;
}) {
  return (
    <div className="flex w-full flex-col justify-between px-1 md:h-full md:rounded-[24px] md:border md:border-slate-200 md:bg-white md:p-5 md:shadow-[0_18px_50px_rgba(16,24,40,0.08)] lg:p-6 xl:p-8">
      <div className="space-y-3 md:space-y-4">
        {/* Tags Section */}
        <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold tracking-wide text-slate-700 transition-colors hover:bg-slate-100 md:px-2.5 md:py-1">
            {cityName ? `${cityName} Project` : "Featured Project"}
          </span>
          {isDldVerified && (
            <span className="inline-flex items-center rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              ✓ DLD Verified
            </span>
          )}
        </div>

        {/* Project Title - Reduced font size */}
        <div>
          <h1 className="text-xl font-bold leading-snug text-slate-900 md:text-2xl lg:text-3xl xl:text-4xl">
            {projectName}
          </h1>
        </div>

        {/* Location and Developer - Single Row */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 md:gap-4 md:border-t md:border-slate-100 md:pt-3 lg:text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="shrink-0 text-slate-400"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="font-medium text-slate-700 truncate">{location}</span>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="shrink-0 text-slate-400"
            >
              <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9 Z" />
              <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
            </svg>
            <span className="font-medium text-slate-700 truncate">{developer}</span>
          </div>
        </div>

        {/* Key Information Boxes - Compact */}
        <div className="grid grid-cols-2 gap-2 md:gap-3 md:border-t md:border-slate-100 md:pt-3">
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 px-3 py-2.5 md:rounded-xl md:px-4 md:py-3">
            <div className="text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 md:text-[10px] md:tracking-[0.1em]">
              Starting Price
            </div>
            <div className="mt-2 flex items-baseline gap-0.5">
              <span className="text-xs font-semibold text-slate-600">AED</span>
              <span className="break-words text-sm font-bold leading-none text-slate-900 md:text-lg lg:text-xl">
                {startingPrice}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 px-3 py-2.5 md:rounded-xl md:px-4 md:py-3">
            <div className="text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 md:text-[10px] md:tracking-[0.1em]">
              Handover
            </div>
            <div className="mt-2 text-sm font-bold leading-none text-slate-900 md:text-lg lg:text-xl">
              {handover}
            </div>
          </div>
        </div>



        {/* Unit Types */}
        {!!unitTypes?.length && (
          <div className="md:border-t md:border-slate-100 md:pt-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
              Unit Types
            </div>
            <div className="flex flex-wrap gap-1.5">
              {unitTypes.map((type, idx) => {
                const unitType = typeof type === "string" ? { label: type } : type;
                const className =
                  "rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-50 transition-colors";

                return (
                  <span key={`${unitType.label}-${idx}`} className={className}>
                    {unitType.label}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <Link
          href="/best-project"
          className="mt-3 flex w-full items-center justify-center rounded-lg border border-[#D9BF72] bg-gradient-to-r from-[#FFF7DC] via-[#FDF4D0] to-[#F8E9B2] px-3 py-2.5 text-sm font-semibold text-[#8A6A12] shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#D9BF72] focus:ring-offset-2"
        >
          Explore Investment Opportunities
        </Link>
      </div>

      {/* Action Buttons - Compact */}
      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 md:mt-5 md:gap-2.5 md:pt-4">
        <button
          onClick={onWhatsAppClick}
          className="flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#25D366] px-3 py-2 text-xs font-semibold text-white shadow-md transition-all hover:bg-[#20BA5A] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 active:bg-[#1a9d4f] md:py-2.5 md:text-sm"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          Chat
        </button>

        <ButtonCta
          btn_text="Brochure"
          btn_class="w-full bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-900 font-semibold px-3 py-2 md:py-2.5 rounded-lg transition-all shadow-md hover:shadow-lg border border-slate-200 flex items-center justify-center gap-1.5 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 whitespace-nowrap"
          form_title={`Download Brochure`}
          source={`Project Detail - Brochure`}
        />
      </div>
    </div>
  );
}

// Separate Image Gallery Component
function ImageGallery({
  images,
  currentIndex,
  onImageChange,
  projectName,
  onImageClick,
}: {
  images: string[];
  currentIndex: number;
  onImageChange: (index: number) => void;
  projectName: string;
  onImageClick: () => void;
}) {
  const imageSizes =
    "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 720px";

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white md:aspect-auto md:h-full md:min-h-[500px] md:rounded-[28px] lg:min-h-[580px]">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/90 via-white/85 to-slate-50/90" />

      {/* Main Image Container - Clickable */}
      <div
        className="absolute inset-0 cursor-pointer group"
        onClick={onImageClick}
      >
        <div className="relative h-full w-full overflow-hidden bg-white transition-transform group-hover:scale-[1.01]">
          <Image
            key={`${images[currentIndex]}-${currentIndex}`}
            src={images[currentIndex]}
            alt={`${projectName} - Image ${currentIndex + 1}`}
            fill
            className="object-cover"
            priority={currentIndex === 0}
            sizes={imageSizes}
          />

          {/* Zoom Indicator */}
          <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 shadow-sm flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
            Zoom
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      {images.length > 1 && (
        <>
          <button
            onClick={() =>
              onImageChange((currentIndex - 1 + images.length) % images.length)
            }
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white p-2.5 rounded-full transition-all shadow-lg hover:shadow-xl z-20 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400"
            aria-label="Previous image"
            type="button"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <button
            onClick={() => onImageChange((currentIndex + 1) % images.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white p-2.5 rounded-full transition-all shadow-lg hover:shadow-xl z-20 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400"
            aria-label="Next image"
            type="button"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          {/* Dot Indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 rounded-full border border-slate-200 bg-white/90 px-2.5 py-2 backdrop-blur-md shadow-lg">
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={() => onImageChange(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? "w-6 bg-slate-800"
                    : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
                aria-label={`Go to image ${idx + 1}`}
                type="button"
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function ProjectHero({
  projectName,
  developer,
  location,
  cityName,
  startingPrice,
  handover,
  paymentPlan,
  unitTypes,
  videoUrl,
  images,
  isDldVerified,
  onWhatsAppClick,
}: ProjectHeroProps) {
  const safeImages = useMemo(
    () => (images && images.length ? images : ["/assets/images/property1.webp"]),
    [images]
  );

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);

  const normalizedVideoUrl = useMemo(
    () => (typeof videoUrl === "string" ? videoUrl.trim() : ""),
    [videoUrl]
  );

  const handleWhatsAppClick = () => {
    if (onWhatsAppClick) {
      onWhatsAppClick();
      return;
    }

    const phone = "+971585112282";
    const message = encodeURIComponent(
      `Hi, I'm interested in ${projectName}. Can you provide more details?`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % safeImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) =>
      (prev - 1 + safeImages.length) % safeImages.length
    );
  };

  useEffect(() => {
    if (currentImageIndex >= safeImages.length) {
      setCurrentImageIndex(0);
    }
  }, [currentImageIndex, safeImages.length]);

  useEffect(() => {
    setVideoError(false);
  }, [normalizedVideoUrl, showVideo]);

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Decorative background gradient */}
      <div className="absolute inset-0 hidden md:block bg-[radial-gradient(circle_at_top_right,rgba(118,170,255,0.12),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(118,170,255,0.08),transparent_28%)]" />

      <div className="relative mx-auto max-w-[1600px] px-4 md:px-6 xl:px-10">
        {/* Desktop / Tablet Hero */}
        <div className="grid grid-cols-1 items-stretch gap-4 py-4 md:grid-cols-12 md:gap-5 md:py-5 lg:gap-6 lg:py-6">
          {/* LEFT CONTENT */}
          <div className="order-2 flex md:order-1 md:col-span-5 xl:col-span-4">
            <ProjectDetailsCard
              projectName={projectName}
              developer={developer}
              location={location}
              cityName={cityName}
              startingPrice={startingPrice}
              handover={handover}
              unitTypes={unitTypes}
              isDldVerified={isDldVerified}
              onWhatsAppClick={handleWhatsAppClick}
            />
          </div>

          {/* RIGHT MEDIA */}
          <div className="relative order-1 md:order-2 md:col-span-7 xl:col-span-8">
            {showVideo && normalizedVideoUrl ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-black shadow-lg md:aspect-auto md:h-full md:min-h-[500px] md:rounded-[28px] lg:min-h-[580px]">
                <video
                  key={normalizedVideoUrl}
                  src={normalizedVideoUrl}
                  className="w-full h-full object-cover"
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                  poster={safeImages[currentImageIndex]}
                  onError={() => setVideoError(true)}
                />

                {videoError && (
                  <div className="absolute inset-0 bg-slate-900 flex items-center justify-center px-4 text-center">
                    <p className="text-slate-300 text-base md:text-lg">
                      Video failed to play. Please check the source file or
                      format.
                    </p>
                  </div>
                )}

                <button
                  onClick={() => setShowVideo(false)}
                  className="absolute top-4 right-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/95 px-4 py-2 text-sm font-semibold text-slate-900 shadow-[0_14px_34px_rgba(15,23,42,0.24)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9BF72] focus:ring-offset-2 focus:ring-offset-black"
                  type="button"
                >
                  View Gallery
                </button>
              </div>
            ) : (
              <>
                <ImageGallery
                  images={safeImages}
                  currentIndex={currentImageIndex}
                  onImageChange={setCurrentImageIndex}
                  projectName={projectName}
                  onImageClick={() => setShowLightbox(true)}
                />

                {normalizedVideoUrl && (
                  <button
                    onClick={() => setShowVideo(true)}
                    className="group absolute right-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-[#D9BF72]/70 bg-[#0D183C] px-3.5 py-2.5 text-sm font-semibold text-white shadow-[0_18px_42px_rgba(13,24,60,0.34)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-white/45 hover:bg-[#162966] hover:shadow-[0_22px_48px_rgba(13,24,60,0.42)] focus:outline-none focus:ring-2 focus:ring-[#D9BF72] focus:ring-offset-2 focus:ring-offset-white"
                    type="button"
                  >
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#D9BF72] text-[#0D183C] shadow-[0_0_0_6px_rgba(217,191,114,0.16)] transition-transform group-hover:scale-105">
                      <span className="absolute inset-0 rounded-full bg-[#D9BF72]/40 opacity-0 transition-opacity group-hover:opacity-100" />
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="relative ml-0.5"
                      >
                        <path d="M8 5v14l11-7-11-7Z" />
                      </svg>
                    </span>
                    <span className="flex flex-col items-start leading-none">
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#D9BF72]">
                        Project
                      </span>
                      <span className="mt-1 text-sm">Watch Video</span>
                    </span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>


      </div>

      {/* Image Lightbox Modal */}
      <ImageLightbox
        isOpen={showLightbox}
        images={safeImages}
        currentIndex={currentImageIndex}
        onClose={() => setShowLightbox(false)}
        onNext={nextImage}
        onPrev={prevImage}
        projectName={projectName}
      />
    </section>
  );
}
