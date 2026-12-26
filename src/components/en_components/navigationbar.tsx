"use client";

import Image from "@/en_components/ui/ImageComponent";
import Link from "next/link";
import NextImage from "next/image";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import LanguageSwitcher from "./languageSwitcher";
import type {
  DynamicNavigationMenuItem,
  NavigationMarketLink,
  NavigationMenuMap,
} from "@/utils/navigationMenuFetch";

type NavigationbarProps = {
  variant?: "default" | "home";
  hideAiAgent?: boolean;
  locale?: "en" | "ar";
  navigationMarkets?: NavigationMarketLink[];
  navigationMenus?: NavigationMenuMap;
  uaeVideosHubAvailable?: boolean;
  uaeQuestionsHubAvailable?: boolean;
};

type NavigationChild = {
  label: string;
  href: string;
  description?: string;
};

type NavigationGroup = {
  title: string;
  items: NavigationChild[];
};

type NavigationItem = {
  label: string;
  href?: string;
  children?: NavigationChild[];
  groups?: NavigationGroup[];
};

const ARABIC_LABELS: Record<string, string> = {
  "Abu Dhabi Communities": "مجتمعات أبوظبي",
  "Abu Dhabi Questions": "أسئلة أبوظبي",
  "Abu Dhabi Videos": "فيديوهات أبوظبي",
  "AI Agent": "الوكيل الذكي",
  "All Properties": "جميع العقارات",
  Articles: "المقالات",
  Blogs: "المدونة",
  Buy: "شراء",
  "Contact Us": "تواصل معنا",
  Countries: "الدول",
  Communities: "المجتمعات",
  Developers: "المطورون",
  "Dubai Communities": "مجتمعات دبي",
  "Dubai Questions": "أسئلة دبي",
  "Dubai Videos": "فيديوهات دبي",
  FAQ: "الأسئلة الشائعة",
  FAQs: "الأسئلة الشائعة",
  "Golden Visa": "الإقامة الذهبية",
  Greece: "اليونان",
  Guide: "الدليل",
  Guides: "الأدلة",
  "Investment Finder": "مساعد الاستثمار",
  Locations: "المواقع",
  "Map View": "عرض الخريطة",
  "Mortgage Calculator": "حاسبة الرهن العقاري",
  "Off Plan": "على الخارطة",
  "Price Tracker": "متتبع الأسعار",
  Projects: "المشاريع",
  Properties: "العقارات",
  "Property Tools": "أدوات العقار",
  "Ras Al Khaimah Communities": "مجتمعات رأس الخيمة",
  Resale: "إعادة البيع",
  "ROI Calculator": "حاسبة العائد الاستثماري",
  "Sharjah Communities": "مجتمعات الشارقة",
  "UAE Blog": "مدونة الإمارات",
  "UAE Questions": "أسئلة الإمارات",
  "UAE Videos": "فيديوهات الإمارات",
  "Umm Al Quwain Communities": "مجتمعات أم القيوين",
  Videos: "الفيديوهات",
  "Virtual Tours": "الجولات الافتراضية",
};

const ARABIC_COUNTRY_LABELS: Record<string, string> = {
  greece: "اليونان",
  uae: "الإمارات",
};

function getArabicLabel(label: string, slug?: string) {
  return (
    (slug ? ARABIC_COUNTRY_LABELS[slug] : undefined) ||
    ARABIC_LABELS[label] ||
    label
  );
}

function localizeHref(href: string | undefined, locale: "en" | "ar") {
  if (!href || locale !== "ar") return href;
  if (
    href === "#" ||
    href.startsWith("/ar") ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  ) {
    return href;
  }

  return href.startsWith("/") ? `/ar${href}` : href;
}

function localizeNavigationItems(
  items: NavigationItem[],
  locale: "en" | "ar",
): NavigationItem[] {
  if (locale !== "ar") return items;

  return items.map((item) => ({
    ...item,
    label: getArabicLabel(item.label),
    href: localizeHref(item.href, locale),
    children: item.children?.map((child) => ({
      ...child,
      label: getArabicLabel(child.label),
      href: localizeHref(child.href, locale) || child.href,
    })),
    groups: item.groups?.map((group) => ({
      ...group,
      title: getArabicLabel(group.title),
      items: group.items.map((child) => ({
        ...child,
        label: getArabicLabel(child.label),
        href: localizeHref(child.href, locale) || child.href,
      })),
    })),
  }));
}

function resolveActiveMenuSlug(
  pathname: string,
  navigationMenus?: NavigationMenuMap,
  locale: "en" | "ar" = "en",
) {
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment =
    locale === "ar" && segments[0]?.toLowerCase() === "ar"
      ? segments[1]?.toLowerCase()
      : segments[0]?.toLowerCase();
  const availableSlugs = new Set(Object.keys(navigationMenus || {}));

  if (firstSegment && availableSlugs.has(firstSegment)) {
    return firstSegment;
  }

  if (availableSlugs.has("default")) {
    return "default";
  }

  if (availableSlugs.has("uae")) {
    return "uae";
  }

  return undefined;
}

function getNavigationGroups(item: NavigationItem): NavigationGroup[] {
  if (item.groups?.length) {
    return item.groups.filter((group) => group.items.length);
  }

  if (item.children?.length) {
    return [{ title: "", items: item.children }];
  }

  return [];
}

function getDesktopDropdownLayout(
  groupCount: number,
  isGroupedDropdown: boolean,
) {
  if (!isGroupedDropdown) {
    return {
      widthClassName: "w-64",
      gridClassName: "space-y-1",
    };
  }

  if (groupCount <= 2) {
    return {
      widthClassName: "w-[min(720px,calc(100vw-2rem))]",
      gridClassName: "grid gap-3 md:grid-cols-2",
    };
  }

  return {
    widthClassName: "w-[min(760px,calc(100vw-2rem))]",
    gridClassName: "grid auto-rows-min gap-3 md:grid-cols-3",
  };
}

function getGroupDisplayTitle(group: NavigationGroup, fallback: string) {
  if (group.title) return group.title;
  if (group.items.length === 1) return group.items[0].label;

  return fallback;
}

function buildNavigationItems({
  markets,
  uaeVideosHubAvailable,
  uaeQuestionsHubAvailable,
  locale = "en",
}: {
  markets: NavigationMarketLink[];
  uaeVideosHubAvailable: boolean;
  uaeQuestionsHubAvailable: boolean;
  locale?: "en" | "ar";
}): NavigationItem[] {
  const countryItems = markets.map((market) => ({
    label: getArabicLabel(market.name, market.slug),
    href: market.href,
    description:
      locale === "ar"
        ? `استكشف عقارات ${getArabicLabel(market.name, market.slug)}`
        : `Explore ${market.name} real estate`,
  }));
  const hasUaeMarket = markets.some(
    (market) => market.slug === "uae" || market.href === "/uae",
  );
  const communityHubItems: NavigationChild[] = hasUaeMarket
    ? [
        {
          label: locale === "ar" ? "مجتمعات دبي" : "Dubai Communities",
          href: "/uae/dubai/communities",
          description:
            locale === "ar"
              ? "المناطق الشهيرة وأدلة المجتمعات"
              : "Popular areas and community guides",
        },
        {
          label: locale === "ar" ? "مجتمعات أبوظبي" : "Abu Dhabi Communities",
          href: "/uae/abu-dhabi/communities",
          description:
            locale === "ar"
              ? "مجتمعات المدينة ومناطق نمط الحياة"
              : "City communities and lifestyle areas",
        },
        {
          label: locale === "ar" ? "مجتمعات الشارقة" : "Sharjah Communities",
          href: "/uae/sharjah/communities",
          description:
            locale === "ar"
              ? "تصفح مجتمعات الشارقة"
              : "Browse Sharjah community hubs",
        },
        {
          label:
            locale === "ar"
              ? "مجتمعات رأس الخيمة"
              : "Ras Al Khaimah Communities",
          href: "/uae/ras-al-khaimah/communities",
          description:
            locale === "ar"
              ? "مجتمعات واجهة بحرية واستثمارية"
              : "Waterfront and investment communities",
        },
        {
          label:
            locale === "ar"
              ? "مجتمعات أم القيوين"
              : "Umm Al Quwain Communities",
          href: "/uae/umm-al-quwain/communities",
          description:
            locale === "ar"
              ? "استكشف مجتمعات أم القيوين"
              : "Explore UAQ communities",
        },
      ]
    : [];
  const guideGroups: NavigationGroup[] = [
    {
      title: locale === "ar" ? "المقالات" : "Articles",
      items: [
        {
          label: locale === "ar" ? "المدونة" : "Blogs",
          href: "/uae/blog",
          description:
            locale === "ar"
              ? "تحديثات السوق ورؤى عقارية"
              : "Market updates and property insights",
        },
        ...(hasUaeMarket
          ? [
              {
                label: locale === "ar" ? "مدونة الإمارات" : "UAE Blog",
                href: "/uae/blog",
                description:
                  locale === "ar"
                    ? "أدلة وأخبار حسب الدولة"
                    : "Country-wise guides and news",
              },
            ]
          : []),
      ],
    },
    {
      title: locale === "ar" ? "الفيديوهات" : "Videos",
      items: uaeVideosHubAvailable
        ? [
            {
              label: locale === "ar" ? "فيديوهات الإمارات" : "UAE Videos",
              href: "/uae/videos",
              description:
                locale === "ar"
                  ? "جولات فيديو وأدلة وتحديثات السوق"
                  : "Video tours, guides and market updates",
            },
            {
              label: locale === "ar" ? "فيديوهات دبي" : "Dubai Videos",
              href: "/uae/dubai/videos",
              description:
                locale === "ar"
                  ? "أدلة وجولات فيديو في دبي"
                  : "Dubai video guides and walkthroughs",
            },
            {
              label: locale === "ar" ? "فيديوهات أبوظبي" : "Abu Dhabi Videos",
              href: "/uae/abu-dhabi/videos",
              description:
                locale === "ar"
                  ? "فيديوهات المدينة وأدلة العقارات"
                  : "City videos and property guides",
            },
          ]
        : [],
    },
    {
      title: locale === "ar" ? "الأسئلة" : "Questions",
      items: uaeQuestionsHubAvailable
        ? [
            {
              label: locale === "ar" ? "أسئلة الإمارات" : "UAE Questions",
              href: "/uae/questions",
              description:
                locale === "ar"
                  ? "أسئلة وأجوبة عقارية"
                  : "Real estate FAQs and answers",
            },
            {
              label: locale === "ar" ? "أسئلة دبي" : "Dubai Questions",
              href: "/uae/dubai/questions",
              description:
                locale === "ar"
                  ? "أسئلة الشراء والاستثمار في دبي"
                  : "Dubai buying and investment FAQs",
            },
            {
              label: locale === "ar" ? "أسئلة أبوظبي" : "Abu Dhabi Questions",
              href: "/uae/abu-dhabi/questions",
              description:
                locale === "ar"
                  ? "أسئلة عقارية في أبوظبي"
                  : "Abu Dhabi real estate FAQs",
            },
          ]
        : [],
    },
  ];

  const items: NavigationItem[] = [
    {
      label: locale === "ar" ? "العقارات" : "Properties",
      children: [
        {
          label: locale === "ar" ? "جميع العقارات" : "All Properties",
          href: "/properties",
        },
        {
          label: locale === "ar" ? "شراء" : "Buy",
          href: "/properties?filter%5Bproperty_type_id%5D=2",
        },
        {
          label: locale === "ar" ? "على الخارطة" : "Off Plan",
          href: "/projects",
        },
        {
          label: locale === "ar" ? "إعادة البيع" : "Resale",
          href: "/properties?filter%5Bproperty_type_id%5D=5",
        },
      ],
    },
    ...(countryItems.length
      ? [
          {
            label: locale === "ar" ? "المواقع" : "Locations",
            groups: [
              {
                title: locale === "ar" ? "الدول" : "Countries",
                items: countryItems,
              },
              {
                title: locale === "ar" ? "المجتمعات" : "Communities",
                items: communityHubItems,
              },
            ],
          },
        ]
      : []),
    {
      label: locale === "ar" ? "المطورون" : "Developers",
      href: "/uae/developers",
    },
    {
      label: locale === "ar" ? "أدوات العقار" : "Property Tools",
      children: [
        {
          label:
            locale === "ar" ? "حاسبة الرهن العقاري" : "Mortgage Calculator",
          href: "/mortgage",
        },
        {
          label: locale === "ar" ? "حاسبة العائد الاستثماري" : "ROI Calculator",
          href: "/tools/roi",
        },
        {
          label: locale === "ar" ? "متتبع الأسعار" : "Price Tracker",
          href: "/price-tracker",
        },
        {
          label: locale === "ar" ? "مساعد الاستثمار" : "Investment Finder",
          href: "/best-project",
        },
        {
          label: locale === "ar" ? "الجولات الافتراضية" : "Virtual Tours",
          href: "/virtual-tours",
        },
        {
          label: locale === "ar" ? "عرض الخريطة" : "Map View",
          href: "/map-view",
        },
      ],
    },
    {
      label: locale === "ar" ? "الأدلة" : "Guides",
      groups: guideGroups,
    },
  ];

  return localizeNavigationItems(items, locale);
}

function Chevron({ open = false }: { open?: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={`h-4 w-4 transition-transform duration-300 ${
        open ? "rotate-180" : ""
      }`}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 12h14m-6-6 6 6-6 6"
      />
    </svg>
  );
}

export default function Navigationbar({
  variant = "default",
  hideAiAgent = false,
  locale = "en",
  navigationMarkets = [],
  navigationMenus,
  uaeVideosHubAvailable = false,
  uaeQuestionsHubAvailable = false,
}: NavigationbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMobileMenu, setOpenMobileMenu] = useState<string | null>(null);
  const [activeMobileGroup, setActiveMobileGroup] = useState<
    Record<string, number>
  >({});
  const [openDesktopMenu, setOpenDesktopMenu] = useState<string | null>(null);
  const [activeDesktopGroup, setActiveDesktopGroup] = useState<
    Record<string, number>
  >({});
  const fallbackNavigationItems = useMemo(
    () =>
      buildNavigationItems({
        markets: navigationMarkets,
        uaeVideosHubAvailable,
        uaeQuestionsHubAvailable,
        locale,
      }),
    [
      locale,
      navigationMarkets,
      uaeVideosHubAvailable,
      uaeQuestionsHubAvailable,
    ],
  );
  const navigationItems = useMemo<NavigationItem[]>(() => {
    const activeMenuSlug = resolveActiveMenuSlug(
      pathname,
      navigationMenus,
      locale,
    );
    const dynamicItems = activeMenuSlug
      ? navigationMenus?.[activeMenuSlug]
      : null;

    if (dynamicItems?.length) {
      return localizeNavigationItems(
        dynamicItems as DynamicNavigationMenuItem[] as NavigationItem[],
        locale,
      );
    }

    return fallbackNavigationItems;
  }, [fallbackNavigationItems, locale, navigationMenus, pathname]);
  const aiAgentHref =
    localizeHref("/ai-real-estate-agent", locale) || "/ai-real-estate-agent";
  const listPropertyHref =
    localizeHref("/list-your-property", locale) || "/list-your-property";
  const homeHref = locale === "ar" ? "/ar" : "/";
  const primaryNavigationLabel =
    locale === "ar" ? "التنقل الرئيسي" : "Primary navigation";
  const aiAgentLabel = locale === "ar" ? "الوكيل الذكي" : "AI Agent";
  const aiAgentText =
    locale === "ar" ? "تحدث مع المساعد الذكي" : "Talk to AI Assistant";
  const aiAgentDescription =
    locale === "ar"
      ? "إرشاد سريع للشراء والاستئجار والاستثمار"
      : "Quick guidance for buying, renting and investing";
  const listPropertyLabel =
    locale === "ar" ? "أضف عقارك" : "List Your Property";
  const browseLabel = locale === "ar" ? "تصفح" : "Browse";
  const openMenuLabel = locale === "ar" ? "فتح القائمة" : "Open menu";
  const closeMenuLabel = locale === "ar" ? "إغلاق القائمة" : "Close menu";
  const menuTextAlignClassName = locale === "ar" ? "text-right" : "text-left";
  const closeButtonPositionClassName = locale === "ar" ? "left-4" : "right-4";
  const isHomeVariant = variant === "home";
  const headerClassName = isHomeVariant
    ? "custom-container absolute left-0 right-0 top-0 z-[1200] py-4 bg-transparent text-white transition-all duration-300"
    : "custom-container py-4 sticky top-0 z-[1200] backdrop-blur-md bg-white/70 border-b transition-all duration-300";
  const navClassName = isHomeVariant
    ? "hidden xl:flex items-center gap-3 whitespace-nowrap font-medium text-white text-[15px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]"
    : "hidden xl:flex items-center gap-3 whitespace-nowrap font-medium text-text text-[15px]";
  const mobileButtonClassName = isHomeVariant
    ? "text-white hover:text-primary focus:outline-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]"
    : "text-text hover:text-primary focus:outline-none";
  const desktopItemClassName = isHomeVariant
    ? "inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-white transition hover:bg-white/12 hover:text-[#F7E7B0]"
    : "inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[#2E2E2E] transition hover:bg-[#F7F2E4] hover:text-primary";
  const dropdownClassName =
    "z-[1300] pt-3 transition-all duration-200 ease-out";
  const dropdownPanelClassName =
    "overflow-hidden rounded-2xl border border-[#C2A349]/20 bg-white/95 p-2 shadow-[0_22px_55px_rgba(13,24,60,0.16)] ring-1 ring-white/60 backdrop-blur-xl";
  const aiAgentDesktopClassName = isHomeVariant
    ? "group relative flex h-12 items-center gap-2 overflow-hidden rounded-full border border-white/20 bg-white/10 px-2.5 pr-2 text-white shadow-[0_12px_32px_rgba(0,0,0,0.18)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#DDBB68]/45 hover:bg-white/16"
    : "group relative flex h-14 items-center gap-3 overflow-hidden rounded-2xl border border-[#C2A349]/25 bg-gradient-to-r from-white via-[#FAF7EF] to-[#F3F7FF] px-3 pr-2 shadow-[0_8px_24px_rgba(13,24,60,0.10)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(13,24,60,0.14)]";
  const aiAgentDesktopHoverLayerClassName = isHomeVariant
    ? "absolute inset-y-0 left-0 w-full -translate-x-full bg-white transition-transform duration-500 ease-out group-hover:translate-x-0"
    : "absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(194,163,73,0.22),_transparent_45%),radial-gradient(circle_at_bottom_left,_rgba(13,24,60,0.12),_transparent_35%)] opacity-80 transition-opacity duration-300 group-hover:opacity-100";
  const aiAgentAvatarWrapClassName = isHomeVariant
    ? "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-md ring-2 ring-white/80"
    : "relative flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md ring-2 ring-white";
  const aiAgentAvatarClassName = isHomeVariant
    ? "relative h-9 w-9 rounded-full object-cover"
    : "relative h-10 w-10 rounded-full object-cover";
  const aiAgentDesktopLabelClassName = isHomeVariant
    ? "text-[9px] font-semibold uppercase tracking-[0.2em] text-[#DDBB68] transition-colors duration-300 group-hover:text-[#0D183C]"
    : "text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C2A349]";
  const aiAgentDesktopTextClassName = isHomeVariant
    ? "text-[12px] font-semibold text-white transition-colors duration-300 group-hover:text-[#0D183C]"
    : "text-[13px] font-semibold text-[#0D183C] transition-colors duration-300 group-hover:text-primary";
  const aiAgentDesktopIconClassName = isHomeVariant
    ? "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0D183C] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:bg-[#0D183C] group-hover:text-white"
    : "relative flex h-8 w-8 items-center justify-center rounded-full bg-[#0D183C] text-white transition-transform duration-300 group-hover:translate-x-0.5";
  const aiAgentMobileClassName = isHomeVariant
    ? "group relative flex h-10 items-center gap-2 overflow-hidden rounded-full border border-white/20 bg-white/10 px-2.5 pr-3 text-white shadow-md backdrop-blur-md"
    : "group relative flex h-10 items-center gap-2 overflow-hidden rounded-full border border-[#C2A349]/25 bg-gradient-to-r from-white to-[#F7F2E4] px-2.5 pr-3 shadow-md";
  const aiAgentMobileTextClassName = isHomeVariant
    ? "text-[11px] font-semibold leading-none text-white"
    : "text-[11px] font-semibold leading-none text-[#0D183C]";
  const listPropertyClassName = isHomeVariant
    ? "group relative flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#F7E7B0] shadow-[0_12px_32px_rgba(0,0,0,0.18)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/70 hover:bg-white/20 hover:text-[#0D183C]"
    : "group relative flex h-14 w-14 items-center justify-center rounded-full border border-[#C2A349]/30 bg-white/95 text-[#C2A349] shadow-[0_8px_20px_rgba(13,24,60,0.10)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C2A349]/50 hover:bg-[#0D183C] hover:text-white hover:shadow-[0_12px_24px_rgba(13,24,60,0.16)]";
  const listPropertyIconWrapClassName = isHomeVariant
    ? "flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-all duration-300 group-hover:bg-white group-hover:text-[#0D183C]"
    : "flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F2E4] transition-all duration-300 group-hover:bg-white/10";

  const closeMobileMenu = () => {
    setMenuOpen(false);
    setOpenMobileMenu(null);
    setActiveMobileGroup({});
  };

  useEffect(() => {
    // Route navigation intentionally collapses any persistent header menus.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
    setOpenMobileMenu(null);
    setActiveMobileGroup({});
    setOpenDesktopMenu(null);
    setActiveDesktopGroup({});
  }, [pathname]);

  return (
    <div
      className={headerClassName}
      dir={locale === "ar" ? "rtl" : undefined}
      data-site-header
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Link href={homeHref}>
            <Image
              src="asset/image/apil-logo_1764917710.png"
              alt="Apil Properties Logo"
              width={120}
              height={50}
              priority
            />
          </Link>
        </div>

        <nav className={navClassName} aria-label={primaryNavigationLabel}>
          {navigationItems.map((item, itemIndex) => {
            const groups = getNavigationGroups(item);
            const hasDropdown = groups.length > 0;
            const isGroupedDropdown =
              groups.length > 1 || Boolean(item.groups?.length);
            const dropdownLayout = getDesktopDropdownLayout(
              groups.length,
              isGroupedDropdown,
            );
            const isFirstItems = itemIndex <= 1;
            const isLastItems = itemIndex >= navigationItems.length - 2;

            const dropdownAlignmentClassName =
              locale === "ar"
                ? isFirstItems
                  ? "right-0 left-auto translate-x-0"
                  : isLastItems
                    ? "left-0 right-auto translate-x-0"
                    : "right-1/2 translate-x-1/2"
                : isFirstItems
                  ? "left-0 right-auto translate-x-0"
                  : isLastItems
                    ? "right-0 left-auto translate-x-0"
                    : "left-1/2 -translate-x-1/2";
            const dropdownPositionClassName = isGroupedDropdown
              ? "fixed left-1/2 top-[82px] -translate-x-1/2"
              : `absolute top-full ${dropdownAlignmentClassName}`;
            const activeGroupIndex = activeDesktopGroup[item.label] ?? 0;
            const activeGroup = groups[activeGroupIndex] || groups[0];

            return hasDropdown ? (
              <div
                key={item.label}
                className="relative flex-shrink-0"
                onMouseEnter={() => {
                  setOpenDesktopMenu(item.label);
                  setActiveDesktopGroup((current) => ({
                    ...current,
                    [item.label]: current[item.label] ?? 0,
                  }));
                }}
                onMouseLeave={() => setOpenDesktopMenu(null)}
              >
                {item.href ? (
                  <Link
                    href={item.href}
                    className={desktopItemClassName}
                    aria-haspopup="menu"
                    aria-expanded={openDesktopMenu === item.label}
                    onClick={() => setOpenDesktopMenu(null)}
                  >
                    {item.label}
                    <Chevron open={openDesktopMenu === item.label} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={desktopItemClassName}
                    aria-haspopup="menu"
                    aria-expanded={openDesktopMenu === item.label}
                    onClick={() =>
                      setOpenDesktopMenu((current) =>
                        current === item.label ? null : item.label,
                      )
                    }
                  >
                    {item.label}
                    <Chevron open={openDesktopMenu === item.label} />
                  </button>
                )}
                <div
                  className={`${dropdownClassName} ${dropdownPositionClassName} ${dropdownLayout.widthClassName} ${
                    openDesktopMenu === item.label
                      ? "visible translate-y-0 opacity-100"
                      : "invisible translate-y-3 opacity-0"
                  }`}
                >
                  <div
                    className={`${dropdownPanelClassName} ${
                      isGroupedDropdown ? "p-3" : "p-2"
                    }`}
                  >
                    {isGroupedDropdown ? (
                      <div className="grid min-h-[340px] grid-cols-[270px_minmax(320px,1fr)] gap-3">
                        <div className="rounded-2xl border border-[#E8DDBE] bg-[#FBFAF6] p-2">
                          <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A7440]">
                            {browseLabel} {item.label}
                          </p>
                          <div className="space-y-1">
                            {groups.map((group, groupIndex) => {
                              const isActiveGroup =
                                groupIndex === activeGroupIndex;

                              return (
                                <button
                                  key={`${item.label}-${group.title || groupIndex}`}
                                  type="button"
                                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 ${menuTextAlignClassName} text-[14px] font-bold leading-5 transition ${
                                    isActiveGroup
                                      ? "bg-[#0D183C] text-white shadow-[0_10px_24px_rgba(13,24,60,0.16)]"
                                      : "text-[#0D183C] hover:bg-[#F7F2E4] hover:text-primary"
                                  }`}
                                  onMouseEnter={() =>
                                    setActiveDesktopGroup((current) => ({
                                      ...current,
                                      [item.label]: groupIndex,
                                    }))
                                  }
                                  onFocus={() =>
                                    setActiveDesktopGroup((current) => ({
                                      ...current,
                                      [item.label]: groupIndex,
                                    }))
                                  }
                                >
                                  <span className="truncate">
                                    {getGroupDisplayTitle(group, item.label)}
                                  </span>
                                  <span
                                    className={`shrink-0 transition ${
                                      isActiveGroup
                                        ? "text-[#DDBB68]"
                                        : "text-[#C2A349]"
                                    }`}
                                  >
                                    <ArrowIcon />
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-[#E8DDBE] bg-white p-4 shadow-[0_8px_20px_rgba(13,24,60,0.04)]">
                          <div className="mb-3 flex items-center justify-between gap-3 border-b border-[#EFE7D2] pb-3">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A7440]">
                                {item.label}
                              </p>
                              <p className="mt-1 text-[18px] font-black leading-6 text-[#0D183C]">
                                {activeGroup
                                  ? getGroupDisplayTitle(
                                      activeGroup,
                                      item.label,
                                    )
                                  : item.label}
                              </p>
                            </div>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F2E4] text-[#C2A349]">
                              <ArrowIcon />
                            </span>
                          </div>

                          <div className="max-h-[360px] space-y-1 overflow-y-auto pr-1">
                            {activeGroup?.items.map((child) => (
                              <Link
                                key={`${item.label}-${activeGroup.title}-${child.href}`}
                                href={child.href}
                                className="group/link flex min-h-[46px] items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold leading-5 text-[#0D183C] transition hover:bg-[#F7F2E4] hover:text-primary"
                                onClick={() => setOpenDesktopMenu(null)}
                              >
                                <span className="min-w-0">
                                  <span className="block truncate">
                                    {child.label}
                                  </span>
                                  {child.description ? (
                                    <span className="mt-0.5 block truncate text-xs font-medium text-[#526070]">
                                      {child.description}
                                    </span>
                                  ) : null}
                                </span>
                                <span className="shrink-0 translate-x-0 text-[#C2A349] opacity-60 transition group-hover/link:translate-x-1 group-hover/link:opacity-100">
                                  <ArrowIcon />
                                </span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className={dropdownLayout.gridClassName}>
                        {groups.map((group, groupIndex) => (
                          <div
                            key={`${item.label}-${group.title || groupIndex}`}
                          >
                            {group.title ? (
                              <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A7440]">
                                {group.title}
                              </p>
                            ) : null}
                            <div className="space-y-1">
                              {group.items.map((child) => (
                                <Link
                                  key={`${item.label}-${child.href}`}
                                  href={child.href}
                                  className="group/link flex min-h-[42px] items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-[13px] font-semibold leading-5 text-[#0D183C] transition hover:bg-[#F7F2E4] hover:text-primary"
                                  onClick={() => setOpenDesktopMenu(null)}
                                >
                                  <span className="min-w-0">
                                    <span className="block truncate">
                                      {child.label}
                                    </span>
                                    {child.description ? (
                                      <span className="mt-0.5 block truncate text-xs font-medium text-[#526070]">
                                        {child.description}
                                      </span>
                                    ) : null}
                                  </span>
                                  <span className="shrink-0 translate-x-0 text-[#C2A349] opacity-60 transition group-hover/link:translate-x-1 group-hover/link:opacity-100">
                                    <ArrowIcon />
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href || "#"}
                className={desktopItemClassName}
                onClick={() => setOpenDesktopMenu(null)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <LanguageSwitcher variant={isHomeVariant ? "home" : "default"} />
          {!hideAiAgent && (
            <Link href={aiAgentHref} className={aiAgentDesktopClassName}>
              <div className={aiAgentDesktopHoverLayerClassName} />
              <div className={aiAgentAvatarWrapClassName}>
                <div className="absolute inset-0 rounded-full bg-[#C2A349]/20 blur-md transition-transform duration-300 group-hover:scale-125" />
                <NextImage
                  src="/assets/images/agent-pic.jpeg"
                  alt="AI real estate agent"
                  width={40}
                  height={40}
                  className={aiAgentAvatarClassName}
                  priority
                />
              </div>
              <div className="relative flex min-w-[124px] flex-col leading-none">
                <span className={aiAgentDesktopLabelClassName}>
                  {aiAgentLabel}
                </span>
                <span className={aiAgentDesktopTextClassName}>
                  {aiAgentText}
                </span>
              </div>
              <div className={aiAgentDesktopIconClassName}>
                <ArrowIcon />
              </div>
            </Link>
          )}

          <Link
            href={listPropertyHref}
            className={listPropertyClassName}
            aria-label={listPropertyLabel}
            onClick={() => setOpenDesktopMenu(null)}
          >
            <span className={listPropertyIconWrapClassName}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 5v14M5 12h14"
                />
              </svg>
            </span>
            <div className="pointer-events-none absolute left-1/2 top-[calc(100%+12px)] z-20 -translate-x-1/2 whitespace-nowrap rounded-xl bg-[#0D183C] px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-xl transition-all duration-200 group-hover:opacity-100">
              {listPropertyLabel}
              <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 bg-[#0D183C]" />
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          {!hideAiAgent && (
            <Link href={aiAgentHref} className={aiAgentMobileClassName}>
              <div className="relative h-7 w-7 overflow-hidden rounded-full ring-2 ring-white">
                <NextImage
                  src="/assets/images/rizwan.webp"
                  alt="AI real estate agent"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-full object-cover"
                  priority
                />
              </div>
              <span className={aiAgentMobileTextClassName}>{aiAgentLabel}</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className={mobileButtonClassName}
            aria-label={openMenuLabel}
            aria-expanded={menuOpen}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-8 w-8"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 7h16M4 12h16M4 17h16"
              />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="absolute left-0 right-0 top-0 z-[1400] max-h-screen overflow-y-auto bg-white text-[#0D183C] shadow-2xl ring-1 ring-[#0D183C]/10 backdrop-blur-md xl:hidden">
          <button
            type="button"
            onClick={closeMobileMenu}
            className={`absolute top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#0D183C]/10 bg-white text-3xl leading-none text-text shadow-lg transition hover:text-primary focus:outline-none ${closeButtonPositionClassName}`}
            aria-label={closeMenuLabel}
          >
            &times;
          </button>

          <nav
            className="flex flex-col p-4 pt-16"
            aria-label={primaryNavigationLabel}
          >
            <div className="mb-4">
              <LanguageSwitcher isMobileDrawer onSelectLanguage={closeMobileMenu} />
            </div>

            {!hideAiAgent && (
              <Link
                href={aiAgentHref}
                className="group mb-4 flex items-center gap-3 overflow-hidden rounded-2xl border border-[#C2A349]/25 bg-gradient-to-r from-[#0D183C] via-[#13255D] to-[#1D326E] px-4 py-3 text-white shadow-lg"
                onClick={closeMobileMenu}
              >
                <div className="relative h-14 w-14 overflow-hidden rounded-full border-2 border-white/70 shadow-lg">
                  <NextImage
                    src="/assets/images/rizwan.webp"
                    alt="AI real estate agent"
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DDBB68]">
                    {aiAgentLabel}
                  </span>
                  <span className="block text-base font-semibold">
                    {aiAgentText}
                  </span>
                  <span className="block text-xs text-white/75">
                    {aiAgentDescription}
                  </span>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                  <ArrowIcon />
                </span>
              </Link>
            )}

            <div className="space-y-2">
              {navigationItems.map((item) => {
                const isOpen = openMobileMenu === item.label;
                const groups = getNavigationGroups(item);
                const isGroupedMobileDropdown = Boolean(item.groups?.length);
                const activeMobileGroupIndex =
                  activeMobileGroup[item.label] ?? 0;
                const activeMobileGroupItems =
                  groups[activeMobileGroupIndex] || groups[0];

                if (!groups.length) {
                  return (
                    <Link
                      key={item.label}
                      href={item.href || "#"}
                      className="flex items-center justify-between rounded-2xl border border-[#0D183C]/8 bg-white px-4 py-3 text-base font-semibold text-[#0D183C] shadow-sm transition hover:border-[#C2A349]/30 hover:bg-[#F7F2E4] hover:text-primary"
                      onClick={closeMobileMenu}
                    >
                      {item.label}
                      <span className="text-[#C2A349]">
                        <ArrowIcon />
                      </span>
                    </Link>
                  );
                }

                return (
                  <div
                    key={item.label}
                    className="overflow-hidden rounded-2xl border border-[#0D183C]/8 bg-white shadow-sm"
                  >
                    <div className="flex items-center">
                      {item.href ? (
                        <Link
                          href={item.href}
                          className="flex-1 px-4 py-3 text-base font-semibold text-[#0D183C] transition hover:bg-[#F7F2E4] hover:text-primary"
                          onClick={closeMobileMenu}
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className={`flex-1 px-4 py-3 ${menuTextAlignClassName} text-base font-semibold text-[#0D183C] transition hover:bg-[#F7F2E4] hover:text-primary`}
                          onClick={() =>
                            setOpenMobileMenu((current) => {
                              const nextValue =
                                current === item.label ? null : item.label;

                              if (nextValue) {
                                setActiveMobileGroup((activeGroups) => ({
                                  ...activeGroups,
                                  [item.label]: activeGroups[item.label] ?? 0,
                                }));
                              }

                              return nextValue;
                            })
                          }
                        >
                          {item.label}
                        </button>
                      )}
                      <button
                        type="button"
                        className="flex h-full min-h-[48px] w-12 items-center justify-center text-[#0D183C] transition hover:bg-[#F7F2E4] hover:text-primary"
                        aria-label={`${
                          isOpen
                            ? locale === "ar"
                              ? "إغلاق"
                              : "Close"
                            : locale === "ar"
                              ? "فتح"
                              : "Open"
                        } ${item.label} menu`}
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenMobileMenu((current) => {
                            const nextValue =
                              current === item.label ? null : item.label;

                            if (nextValue) {
                              setActiveMobileGroup((activeGroups) => ({
                                ...activeGroups,
                                [item.label]: activeGroups[item.label] ?? 0,
                              }));
                            }

                            return nextValue;
                          })
                        }
                      >
                        <Chevron open={isOpen} />
                      </button>
                    </div>
                    <div
                      className={`grid transition-all duration-300 ${
                        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="border-t border-[#0D183C]/8 bg-[#FAFAFA] p-2">
                          {isGroupedMobileDropdown && groups.length > 1 ? (
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-2">
                                {groups.map((group, groupIndex) => {
                                  const isActiveGroup =
                                    groupIndex === activeMobileGroupIndex;

                                  return (
                                    <button
                                      key={`${item.label}-${group.title || groupIndex}`}
                                      type="button"
                                      className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 py-2 ${menuTextAlignClassName} text-[13px] font-bold leading-5 transition ${
                                        isActiveGroup
                                          ? "bg-[#0D183C] text-white shadow-[0_8px_18px_rgba(13,24,60,0.14)]"
                                          : "border border-[#E8DDBE] bg-white text-[#0D183C] hover:bg-[#F7F2E4] hover:text-primary"
                                      }`}
                                      onClick={() =>
                                        setActiveMobileGroup((current) => ({
                                          ...current,
                                          [item.label]: groupIndex,
                                        }))
                                      }
                                    >
                                      <span className="truncate">
                                        {getGroupDisplayTitle(
                                          group,
                                          item.label,
                                        )}
                                      </span>
                                      <span
                                        className={`shrink-0 ${
                                          isActiveGroup
                                            ? "text-[#DDBB68]"
                                            : "text-[#C2A349]"
                                        }`}
                                      >
                                        <ArrowIcon />
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="rounded-2xl border border-[#E8DDBE] bg-white p-2 shadow-sm">
                                <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A7440]">
                                  {activeMobileGroupItems
                                    ? getGroupDisplayTitle(
                                        activeMobileGroupItems,
                                        item.label,
                                      )
                                    : item.label}
                                </p>
                                <div className="max-h-[320px] overflow-y-auto pr-1">
                                  {activeMobileGroupItems?.items.map(
                                    (child) => (
                                      <Link
                                        key={`${item.label}-${activeMobileGroupItems.title}-${child.href}`}
                                        href={child.href}
                                        className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#0D183C] transition hover:bg-[#F7F2E4] hover:text-primary"
                                        onClick={closeMobileMenu}
                                      >
                                        <span className="min-w-0">
                                          <span className="block truncate">
                                            {child.label}
                                          </span>
                                          {child.description ? (
                                            <span className="mt-0.5 block text-xs text-[#526070]">
                                              {child.description}
                                            </span>
                                          ) : null}
                                        </span>
                                        <span className="shrink-0 text-[#C2A349]">
                                          <ArrowIcon />
                                        </span>
                                      </Link>
                                    ),
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            groups.map((group, groupIndex) => (
                              <div
                                key={`${item.label}-${group.title || groupIndex}`}
                                className="py-1"
                              >
                                {group.title ? (
                                  <p className="px-4 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A7440]">
                                    {group.title}
                                  </p>
                                ) : null}
                                {group.items.map((child) => (
                                  <Link
                                    key={`${item.label}-${child.href}`}
                                    href={child.href}
                                    className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#0D183C] transition hover:bg-[#F7F2E4] hover:text-primary"
                                    onClick={closeMobileMenu}
                                  >
                                    <span className="min-w-0">
                                      <span className="block truncate">
                                        {child.label}
                                      </span>
                                      {child.description ? (
                                        <span className="mt-0.5 block text-xs text-[#526070]">
                                          {child.description}
                                        </span>
                                      ) : null}
                                    </span>
                                    <span className="shrink-0 text-[#C2A349]">
                                      <ArrowIcon />
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </nav>

          <div className="px-4 pb-5 pt-2">
            <Link
              href={listPropertyHref}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-secondary"
              onClick={closeMobileMenu}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 5v14M5 12h14"
                  />
                </svg>
              </span>
              {listPropertyLabel}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
