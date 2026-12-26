"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function UkFlagIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 30" className={`rounded-full overflow-hidden shrink-0 border border-white/30 ${className}`}>
      <clipPath id="uk-flag-clip"><path d="M0,0 v30 h60 v-30 z"/></clipPath>
      <clipPath id="uk-flag-t"><path d="M30,15 h30 v15 z M30,15 h-30 v-15 z M30,15 h-30 v15 z M30,15 h30 v-15 z"/></clipPath>
      <g clipPath="url(#uk-flag-clip)">
        <path d="M0,0 v30 h60 v-30 z" fill="#012169"/>
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6"/>
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#uk-flag-t)" stroke="#C8102E" strokeWidth="4"/>
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10"/>
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6"/>
      </g>
    </svg>
  );
}

export function UaeFlagIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 600" className={`rounded-full overflow-hidden shrink-0 border border-white/30 ${className}`}>
      <rect width="1200" height="200" fill="#00732f"/>
      <rect y="200" width="1200" height="200" fill="#ffffff"/>
      <rect y="400" width="1200" height="200" fill="#000000"/>
      <rect width="300" height="600" fill="#ff0000"/>
    </svg>
  );
}

interface LanguageSwitcherProps {
  variant?: "default" | "home";
  isMobileDrawer?: boolean;
  compact?: boolean;
  className?: string;
  onSelectLanguage?: () => void;
}

export default function LanguageSwitcher({
  variant = "default",
  isMobileDrawer = false,
  compact = false,
  className = "",
  onSelectLanguage,
}: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const isArabic = Boolean(pathname?.startsWith("/ar") || pathname === "/ar");

  const englishHref = isArabic
    ? pathname?.replace(/^\/ar(?=\/|$)/, "") || "/"
    : pathname || "/";

  const arabicHref = isArabic
    ? pathname || "/ar"
    : `/ar${pathname === "/" ? "" : pathname || ""}`;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 1. Mobile Drawer View
  if (isMobileDrawer) {
    return (
      <div className={`overflow-hidden rounded-2xl border border-[#C2A349]/25 bg-gradient-to-r from-white via-[#FAF7F0] to-white p-3 shadow-md ${className}`}>
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A7440]">
            {isArabic ? "اختر اللغة / Language" : "Language / اختر اللغة"}
          </span>
          <span className="text-[11px] font-bold text-[#8A7440]">
            {isArabic ? "العربية" : "English"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={englishHref}
            onClick={() => {
              setOpen(false);
              onSelectLanguage?.();
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold transition-all duration-200 ${
              !isArabic
                ? "border border-[#C2A349] bg-[#0D183C] text-white shadow-md"
                : "border border-gray-200 bg-white text-[#0D183C] hover:border-[#C2A349]/40 hover:bg-[#FAF6ED]"
            }`}
          >
            <UkFlagIcon className="h-4 w-4" />
            <span>English</span>
          </Link>

          <Link
            href={arabicHref}
            onClick={() => {
              setOpen(false);
              onSelectLanguage?.();
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold transition-all duration-200 ${
              isArabic
                ? "border border-[#C2A349] bg-[#0D183C] text-white shadow-md"
                : "border border-gray-200 bg-white text-[#0D183C] hover:border-[#C2A349]/40 hover:bg-[#FAF6ED]"
            }`}
          >
            <UaeFlagIcon className="h-4 w-4" />
            <span>العربية</span>
          </Link>
        </div>
      </div>
    );
  }

  // 2. Compact Mobile Header Icon Pill
  if (compact) {
    const targetHref = isArabic ? englishHref : arabicHref;
    const targetLabel = isArabic ? "EN" : "عربي";

    return (
      <Link
        href={targetHref}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition-all duration-200 ${
          variant === "home"
            ? "border-white/30 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
            : "border-[#C2A349]/30 bg-white text-[#0D183C] shadow-xs hover:border-[#C2A349] hover:bg-[#FAF6ED]"
        } ${className}`}
      >
        {isArabic ? <UkFlagIcon className="h-3.5 w-3.5" /> : <UaeFlagIcon className="h-3.5 w-3.5" />}
        <span>{targetLabel}</span>
      </Link>
    );
  }

  // 3. Desktop Header Switcher (Sleek, Compact, Matching Screenshot 2)
  const isHomeVariant = variant === "home";

  const triggerBtnClassName = isHomeVariant
    ? "inline-flex h-10 items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-bold text-white shadow-sm backdrop-blur-md transition-all duration-200 hover:border-white/60 hover:bg-white/25"
    : "inline-flex h-11 items-center gap-2 rounded-2xl border border-[#C2A349]/30 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0D183C] shadow-xs transition-all duration-200 hover:border-[#C2A349] hover:bg-[#FAF6ED]";

  return (
    <div ref={containerRef} className={`relative z-[1350] ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={triggerBtnClassName}
        aria-label="Switch Language"
        aria-expanded={open}
      >
        {isArabic ? (
          <>
            <UaeFlagIcon className="h-4 w-4" />
            <span>AR</span>
          </>
        ) : (
          <>
            <UkFlagIcon className="h-4 w-4" />
            <span>EN</span>
          </>
        )}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className={`h-3 w-3 text-[#C2A349] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-44 overflow-hidden rounded-2xl border border-black/10 bg-white/95 p-1.5 shadow-[0_16px_40px_rgba(13,24,60,0.15)] backdrop-blur-xl ring-1 ring-black/5 transition-all duration-200">
          <div className="space-y-1">
            <Link
              href={englishHref}
              onClick={() => {
                setOpen(false);
                onSelectLanguage?.();
              }}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition-all duration-150 ${
                !isArabic
                  ? "bg-[#0D183C] text-white shadow-sm"
                  : "text-[#0D183C] hover:bg-[#FAF6ED] hover:text-primary"
              }`}
            >
              <div className="flex items-center gap-2">
                <UkFlagIcon className="h-4 w-4" />
                <span>English (EN)</span>
              </div>
              {!isArabic && (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="h-3.5 w-3.5 text-[#C2A349]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </Link>

            <Link
              href={arabicHref}
              onClick={() => {
                setOpen(false);
                onSelectLanguage?.();
              }}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition-all duration-150 ${
                isArabic
                  ? "bg-[#0D183C] text-white shadow-sm"
                  : "text-[#0D183C] hover:bg-[#FAF6ED] hover:text-primary"
              }`}
            >
              <div className="flex items-center gap-2">
                <UaeFlagIcon className="h-4 w-4" />
                <span>العربية (AR)</span>
              </div>
              {isArabic && (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="h-3.5 w-3.5 text-[#C2A349]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
