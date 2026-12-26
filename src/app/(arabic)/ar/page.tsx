import type { Metadata } from "next";
import Image from "next/image";
import Searchtab from "@/ar_components/searchtab";
import PremiumHomeHero from "@/ar_components/PremiumHomeHero";
import HomePropertyTabs from "@/ar_components/HomePropertyTabs";
import HomeCountryPropertySection from "@/ar_components/HomeCountryPropertySection";
import {
  GoogleRatingTrustCard,
  GoogleReviewsTestimonialsSection,
} from "@/ar_components/HomeGoogleReviews";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BadgeDollarSign,
  Bot,
  Building2,
  Calculator,
  ChartNoAxesCombined,
  ChevronRight,
  Clock3,
  EyeOff,
  Handshake,
  Heart,
  Home,
  KeyRound,
  Landmark,
  MapPinned,
  MessageCircle,
  PhoneCall,
  Play,
  RotateCcw,
  SearchCheck,
  ShieldCheck,
  TrendingUp,
  UsersRound,
  Video,
} from "lucide-react";
import { CachedFetchAr } from "@/utils/fetchAr";
import { resolveCountryIdFromSlug } from "@/utils/relatedListings";
import type {
  IProperty,
  IPropertyResponse,
  IPropertyType,
} from "@/types/property";
import ImageComponent from "@/ar_components/ui/ImageComponent";
import type { IHomePageResponse } from "@/types/homePage";
import type { IDeveloper, IDeveloperResponse } from "@/types/developer";
import type { IContactUs, IContactUsResponse } from "@/types/contactUs";
import type { ICountryCitiesResponse, ICountryCityItem } from "@/types/city";
import type {
  ICountryServiceListingItem,
  ICountryServiceListingResponse,
} from "@/types/service";
import type { IQuestion } from "@/types/questions";
import {
  fetchQuestionPreviewItems,
  getQuestionCategorySlug,
  getQuestionRoute,
} from "@/utils/questionsPageFetch";
import Link from "next/link";
import type { IVideoResponse, IVideo } from "@/types/video";
import ProjectCard from "./projects/ProjectCard";
import RealEstateAgentSchema from "./schema/realEstateAgent";
import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";

const homeTrustHighlights: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
}[] = [
  {
    title: "موثق ١٠٠%",
    subtitle: "القوائم",
    icon: BadgeCheck,
  },
  {
    title: "بدون رسوم",
    subtitle: "خفية",
    icon: EyeOff,
  },
  {
    title: "مستشارون عقاريون",
    subtitle: "خبراء",
    icon: UsersRound,
  },
  {
    title: "دعم ما بعد",
    subtitle: "البيع",
    icon: Handshake,
  },
];

const exploreRealEstateItems: {
  title: string;
  caption: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    title: "عقارات للبيع",
    caption: "استكشف المنازل الجاهزة",
    href: "/ar/uae/sale",
    icon: Building2,
  },
  {
    title: "عقارات على الخارطة",
    caption: "مشاريع جديدة",
    href: "/ar/projects",
    icon: Landmark,
  },
  {
    title: "عقارات إعادة البيع",
    caption: "منازل جاهزة لإعادة البيع",
    href: "/ar/uae/resale",
    icon: RotateCcw,
  },
  {
    title: "عقارات للإيجار",
    caption: "منازل للإيجار في دبي",
    href: "/ar/properties?filter%5Bproperty_type_id%5D=3",
    icon: KeyRound,
  },
];

type HomePropertyMarketCard = {
  title: string;
  href: string;
  image: string;
  imageAlt: string;
  listings: string;
};

type HomeCommunityCard = {
  title: string;
  href: string;
  image: string;
  imageAlt: string;
  price: string;
};

type HomeServiceLink = {
  title: string;
  href: string;
  icon: LucideIcon;
};

type HomeCommunityApiItem = {
  id: number;
  slug: string | null;
  name: string | null;
  explore_more_property?: {
    explore_more_property_image?: string | null;
    explore_more_property_img_alt?: string | null;
  } | null;
};

type HomeCommunityResponse = {
  data: HomeCommunityApiItem[];
};

type CommonListingAvailabilityResponse = {
  data?: { id?: number | string | null }[] | null;
};

type HomeQuestionLink = {
  title: string;
  href: string;
};

const googleReviewUrl = "https://share.google/jbmfrPvMDVTqT9xqc";

const smartPropertyTools: {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}[] = [
  {
    title: "مكتشف الاستثمار",
    description: "اعثر على أفضل العقارات الاستثمارية حسب ميزانيتك وأهدافك",
    href: "/best-project",
    icon: BadgeDollarSign,
    badge: "الأكثر استخداماً",
  },
  {
    title: "حاسبة الرهن العقاري",
    description: "احسب قسط الرهن العقاري الشهري فوراً",
    href: "/mortgage",
    icon: Calculator,
  },
  {
    title: "حاسبة العائد الاستثماري",
    description: "قدّر العائد الإيجاري والعوائد الاستثمارية",
    href: "/tools/roi",
    icon: ChartNoAxesCombined,
  },
  {
    title: "متتبع الأسعار",
    description: "تابع اتجاهات أسعار العقارات في دبي",
    href: "/price-tracker",
    icon: TrendingUp,
  },
  {
    title: "الجولات الافتراضية",
    description: "استكشف العقارات عن بُعد",
    href: "/virtual-tours",
    icon: Video,
  },
  {
    title: "عرض الخريطة",
    description: "تصفح العقارات حسب الموقع",
    href: "/map-view",
    icon: MapPinned,
  },
];

const gatewayHighlights: {
  title: string;
  icon: LucideIcon;
}[] = [
  {
    title: "اختيار ذكي للأصول",
    icon: SearchCheck,
  },
  {
    title: "وصول إلى أبرز المطورين",
    icon: Landmark,
  },
  {
    title: "أصول بعوائد مرتفعة",
    icon: ChartNoAxesCombined,
  },
  {
    title: "استشارات شفافة",
    icon: ShieldCheck,
  },
];

const gatewayGuideLinks = [
  {
    title: "أفضل المناطق للاستثمار في دبي",
    href: "/ar/uae/blog/what-are-the-best-locations-to-buy-property-in-dubai",
  },
  {
    title: "دليل شراء العقارات في دبي",
    href: "/ar/uae/blog/buying-property-in-dubai-the-complete-guide",
  },
  {
    title: "العقار على الخارطة أم الجاهز - أيهما أفضل؟",
    href: "/ar/uae/blog/off-plan-vs-ready-properties-which-is-right-for-you",
  },
  {
    title: "تكاليف شراء عقار في دبي",
    href: "/ar/uae/blog/buying-property-in-dubai-for-foreigners",
  },
];

const trustedAgencyStats: {
  label: string;
  value: string;
  icon: LucideIcon;
}[] = [
  {
    label: "مسجل لدى ريرا",
    value: "٢٨١٣٠",
    icon: Award,
  },
  {
    label: "مرخص من دائرة الأراضي",
    value: "موثق",
    icon: BadgeCheck,
  },
  {
    label: "منذ ٢٠١٤",
    value: "في دبي",
    icon: Building2,
  },
];

function getHomeCleanString(value?: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function getHomeImageSrc(path?: string | null) {
  const cleanPath = getHomeCleanString(path);

  if (!cleanPath) return undefined;

  if (/^https?:\/\//i.test(cleanPath) || cleanPath.startsWith("/")) {
    return cleanPath;
  }

  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, "");

  return baseUrl
    ? `${baseUrl}/${cleanPath.replace(/^\//, "")}`
    : `/${cleanPath.replace(/^\//, "")}`;
}

function isUaeCity(city: ICountryCityItem) {
  const countrySlug = city.country?.slug?.toLowerCase();

  return !countrySlug || countrySlug === "uae";
}

function createCommonListingAvailabilityEndpoint({
  citySlug,
  communitySlug,
}: {
  citySlug?: string;
  communitySlug?: string;
}) {
  const params = new URLSearchParams();
  params.set("filter[country_slug]", "uae");

  if (citySlug) params.set("filter[city_slug]", citySlug);
  if (communitySlug) params.set("filter[community_area_slug]", communitySlug);

  return `common-listing?${params.toString()}`;
}

async function hasCommonListingContent({
  citySlug,
  communitySlug,
}: {
  citySlug?: string;
  communitySlug?: string;
}) {
  try {
    const response = await CachedFetchAr<CommonListingAvailabilityResponse>(
      createCommonListingAvailabilityEndpoint({ citySlug, communitySlug }),
      0,
    );

    return Boolean(response.data?.some((item) => item?.id));
  } catch (error) {
    console.error(
      "فشل التحقق من توفر محتوى قوائم الصفحة الرئيسية",
      citySlug || communitySlug,
      error,
    );
    return false;
  }
}

async function getPublishedHomeCitySlugs(cities: ICountryCityItem[]) {
  const citySlugs = Array.from(
    new Set(
      cities
        .filter(isUaeCity)
        .map((city) => getHomeCleanString(city.slug))
        .filter((slug): slug is string => Boolean(slug)),
    ),
  );

  const checks = await Promise.all(
    citySlugs.map(async (slug) => ({
      slug,
      isPublished: await hasCommonListingContent({ citySlug: slug }),
    })),
  );

  return new Set(
    checks.filter(({ isPublished }) => isPublished).map(({ slug }) => slug),
  );
}

async function getPublishedHomeCommunitySlugs(
  communities: HomeCommunityApiItem[],
) {
  const communitySlugs = Array.from(
    new Set(
      communities
        .map((community) => getHomeCleanString(community.slug))
        .filter((slug): slug is string => Boolean(slug)),
    ),
  );

  const checks = await Promise.all(
    communitySlugs.map(async (slug) => ({
      slug,
      isPublished: await hasCommonListingContent({
        citySlug: "dubai",
        communitySlug: slug,
      }),
    })),
  );

  return new Set(
    checks.filter(({ isPublished }) => isPublished).map(({ slug }) => slug),
  );
}

function buildUaePropertyMarketCards(
  cities: ICountryCityItem[],
  publishedCitySlugs: Set<string>,
): HomePropertyMarketCard[] {
  if (!cities.length || !publishedCitySlugs.size) return [];

  return cities.flatMap<HomePropertyMarketCard>((apiCity) => {
    if (!isUaeCity(apiCity)) return [];

    const slug = getHomeCleanString(apiCity.slug);
    const title = getHomeCleanString(apiCity.name);

    if (!slug || !title || !publishedCitySlugs.has(slug)) return [];

    const image = getHomeImageSrc(
      apiCity.image ||
        apiCity.explore_more_property?.explore_more_property_image,
    );

    if (!image) return [];

    return [
      {
        title,
        href: `/ar/uae/${slug}`,
        image,
        imageAlt:
          getHomeCleanString(apiCity.img_alt) ||
          getHomeCleanString(
            apiCity.explore_more_property?.explore_more_property_img_alt,
          ) ||
          `${title} سوق العقارات`,
        listings: "استكشف العقارات",
      },
    ];
  });
}

function buildTopDubaiCommunityCards(
  communities: HomeCommunityApiItem[],
  publishedCommunitySlugs: Set<string>,
): HomeCommunityCard[] {
  if (!communities.length || !publishedCommunitySlugs.size) return [];

  return communities
    .flatMap<HomeCommunityCard>((community) => {
      const slug = getHomeCleanString(community.slug);
      const title = getHomeCleanString(community.name);

      if (!slug || !title || !publishedCommunitySlugs.has(slug)) return [];

      const image = getHomeImageSrc(
        community.explore_more_property?.explore_more_property_image,
      );

      if (!image) return [];

      return [
        {
          title,
          href: `/ar/uae/dubai/communities/${slug}`,
          image,
          imageAlt:
            getHomeCleanString(
              community.explore_more_property?.explore_more_property_img_alt,
            ) || `${title} مجتمع في دبي`,
          price: "استكشف المجتمع",
        },
      ];
    })
    .slice(0, 4);
}

function getHomeServiceIcon(slug?: string, title?: string): LucideIcon {
  const source = `${slug || ""} ${title || ""}`.toLowerCase();

  if (source.includes("mortgage")) return Calculator;
  if (source.includes("golden") || source.includes("visa")) return ShieldCheck;
  if (source.includes("investment") || source.includes("asset")) {
    return ChartNoAxesCombined;
  }
  if (source.includes("tenant")) return UsersRound;
  if (source.includes("handover") || source.includes("conveyancing")) {
    return KeyRound;
  }
  if (source.includes("valuation")) return BadgeDollarSign;
  if (source.includes("buy")) return Building2;
  if (source.includes("sell")) return Handshake;

  return Home;
}

function formatHomeServiceTitle(title: string) {
  return title
    .replace(/^best\s+/i, "")
    .replace(/\s+In\s+UAE\b/g, " in UAE")
    .replace(/\s+in\s+UAE\b/i, " in UAE");
}

function buildHomeServiceLinks(
  services: ICountryServiceListingItem[],
): HomeServiceLink[] {
  const serviceLinks = services.reduce<HomeServiceLink[]>((items, service) => {
    const rawTitle =
      getHomeCleanString(service.name) ||
      getHomeCleanString(service.service?.name);
    const slug =
      getHomeCleanString(service.slug) ||
      getHomeCleanString(service.service?.slug);

    if (!rawTitle || !slug) return items;

    items.push({
      title: formatHomeServiceTitle(rawTitle),
      href: `/ar/uae/services/${slug}`,
      icon: getHomeServiceIcon(slug, rawTitle),
    });

    return items;
  }, []);

  return serviceLinks.slice(0, 7);
}

function buildHomeQuestionLinks(questions: IQuestion[]): HomeQuestionLink[] {
  const questionLinks = questions.reduce<HomeQuestionLink[]>(
    (items, question) => {
      const title = getHomeCleanString(question.question);
      const questionSlug = getHomeCleanString(question.slug);
      const categorySlug = getQuestionCategorySlug(question);

      if (!title || !questionSlug || !categorySlug) return items;

      items.push({
        title,
        href: `/ar${getQuestionRoute({
          countrySlug: question.country?.slug || "uae",
          citySlug: question.city?.slug,
          categorySlug,
          questionSlug,
        })}`,
      });

      return items;
    },
    [],
  );

  return questionLinks.slice(0, 6);
}

function formatCompactVideoDuration(duration: string | null) {
  if (!duration) return "";

  const parts = duration.split(":");
  if (parts.length === 3) {
    const [, minutes, seconds] = parts;
    return `${Number(minutes)}:${seconds.padStart(2, "0")}`;
  }

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return `${Number(minutes)}:${seconds.padStart(2, "0")}`;
  }

  return duration;
}

function getHomeUaeVideoHref(video: IVideo, allowHubFallback = true) {
  const categorySlug = video.video_category?.slug || video.category?.slug;

  if (categorySlug) return `/ar/uae/videos/${categorySlug}/${video.slug}`;

  return allowHubFallback ? "/ar/uae/videos" : "";
}

function HomeIntroSection({
  uaeVideosHubAvailable,
}: {
  uaeVideosHubAvailable: boolean;
}) {
  return (
    <section
      className="bg-white pt-8 pb-10 md:pt-12 md:pb-14"
      aria-labelledby="home-intro-heading"
    >
      <div className="custom-container">
        <div className="grid gap-6 lg:grid-cols-[minmax(300px,390px)_minmax(0,1fr)] lg:items-center lg:gap-8">
          <div className="relative aspect-[16/9] min-h-[190px] overflow-hidden rounded-lg bg-[#113564] shadow-[0_14px_32px_rgba(17,53,100,0.14)] ring-1 ring-[#E8EDF3] sm:min-h-0">
            <Image
              src="/assets/images/Dubai%20Marina.png"
              alt="أفق دبي مارينا والواجهة البحرية"
              fill
              sizes="(max-width: 1024px) 100vw, 390px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[#071120]/10" />
            {uaeVideosHubAvailable ? (
              <Link
                href="/ar/uae/videos"
                aria-label="شاهد فيديوهات APIL Properties العقارية في دبي"
                className="group absolute inset-0 flex items-center justify-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#113564]/90 text-white shadow-[0_10px_24px_rgba(0,0,0,0.25)] ring-1 ring-white/20 transition group-hover:scale-105 group-hover:bg-[#E7632B]">
                  <Play
                    className="ml-1 h-6 w-6"
                    fill="currentColor"
                    strokeWidth={1.8}
                  />
                </span>
              </Link>
            ) : null}
          </div>

          <div className="min-w-0">
            <h1
              id="home-intro-heading"
              className="text-[22px] font-bold leading-[30px] text-[#111827] md:text-[26px] md:leading-[34px]"
            >
              شركة عقارية في دبي للشراء والبيع والاستثمار
            </h1>
            <p className="mt-3 max-w-[900px] text-[14px] leading-[23px] text-[#535A64] md:text-[15px] md:leading-[26px]">
              استكشف عقارات دبي للبيع، بما في ذلك المشاريع على الخارطة والمنازل
              الجاهزة وفرص إعادة البيع. تساعد APIL Properties المشترين
              والمستثمرين على مقارنة المواقع والأسعار وخطط الدفع والعوائد
              المحتملة بإرشاد واضح واحترافي.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {homeTrustHighlights.map(({ title, subtitle, icon: Icon }) => (
                <div
                  key={`${title}-${subtitle}`}
                  className="flex min-h-[76px] items-center gap-3 rounded-lg border border-[#E7E9EE] bg-white px-4 py-3 shadow-[0_10px_24px_rgba(17,53,100,0.08)]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#FFF7EF] text-[#E7A245] ring-1 ring-[#F3DEC3]">
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0 text-[12px] font-bold leading-[16px] text-[#15233B]">
                    <span className="block">{title}</span>
                    <span className="block">{subtitle}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ExploreDubaiRealEstateSection() {
  return (
    <section
      className="bg-[#F8FAFC] py-10 md:py-14"
      aria-labelledby="explore-dubai-real-estate-heading"
    >
      <div className="custom-container">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="explore-dubai-real-estate-heading"
            className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]"
          >
            تصفح عقارات الإمارات حسب الفئة
          </h2>
          <Link
            href="/ar/uae"
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
          >
            عرض الكل
            <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
          {exploreRealEstateItems.map(
            ({ title, caption, href, icon: Icon }) => (
              <Link
                key={title}
                href={href}
                className="group flex min-h-[142px] flex-col items-center justify-center rounded-lg border border-[#E7E9EE] bg-white px-3 py-5 text-center shadow-[0_12px_26px_rgba(17,53,100,0.08)] transition hover:-translate-y-0.5 hover:border-[#E8B45B] hover:shadow-[0_18px_34px_rgba(17,53,100,0.13)] sm:min-h-[152px] sm:px-4"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#FFF7EF] text-[#E7A245] ring-1 ring-[#F2DEC3] transition group-hover:bg-[#E7A245] group-hover:text-white">
                  <Icon className="h-7 w-7" strokeWidth={1.75} />
                </span>
                <span className="mt-3 max-w-[130px] text-[15px] font-bold leading-[19px] text-[#15233B]">
                  {title}
                </span>
                <span className="mt-1 text-[13px] font-medium leading-[18px] text-[#6B7280]">
                  {caption}
                </span>
              </Link>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

function ExploreUaePropertyMarketsSection({
  cards,
}: {
  cards: HomePropertyMarketCard[];
}) {
  if (!cards.length) return null;

  return (
    <section
      className="bg-white py-10 md:py-14"
      aria-labelledby="explore-uae-property-markets-heading"
    >
      <div className="custom-container">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="explore-uae-property-markets-heading"
            className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]"
          >
            ابحث عن العقارات حسب الموقع
          </h2>
          <Link
            href="/ar/uae"
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
          >
            عرض كل المدن
            <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {cards.map(({ title, href, image, imageAlt, listings }) => (
            <Link
              key={href}
              href={href}
              className="group overflow-hidden rounded-lg border border-[#E7E9EE] bg-white shadow-[0_12px_26px_rgba(17,53,100,0.08)] transition hover:-translate-y-0.5 hover:border-[#E8B45B] hover:shadow-[0_18px_34px_rgba(17,53,100,0.13)]"
            >
              <div className="relative h-[96px] overflow-hidden bg-[#EEF2F6] sm:h-[118px]">
                <Image
                  src={image}
                  alt={imageAlt}
                  fill
                  loading="eager"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,17,32,0)_42%,rgba(7,17,32,0.28)_100%)]" />
              </div>
              <div className="px-3 py-3 sm:px-4 sm:py-4">
                <h3 className="truncate text-[16px] font-bold leading-[22px] text-[#15233B] transition group-hover:text-[#E7632B]">
                  {title}
                </h3>
                <p className="mt-1 text-[13px] font-medium leading-[18px] text-[#6B7280]">
                  {listings}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function ExploreTopDubaiCommunitiesSection({
  cards,
}: {
  cards: HomeCommunityCard[];
}) {
  if (!cards.length) return null;

  return (
    <section
      className="bg-[#F8FAFC] py-10 md:py-14"
      aria-labelledby="explore-top-dubai-communities-heading"
    >
      <div className="custom-container">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="explore-top-dubai-communities-heading"
            className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]"
          >
            استكشف أفضل الأحياء والمناطق في دبي
          </h2>
          <Link
            href="/ar/uae/dubai/communities"
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
          >
            عرض كل المجتمعات
            <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {cards.map(({ title, href, image, imageAlt, price }) => (
            <Link
              key={href}
              href={href}
              className="group overflow-hidden rounded-lg border border-[#E7E9EE] bg-white shadow-[0_12px_26px_rgba(17,53,100,0.08)] transition hover:-translate-y-0.5 hover:border-[#E8B45B] hover:shadow-[0_18px_34px_rgba(17,53,100,0.13)]"
            >
              <div className="relative h-[104px] overflow-hidden bg-[#EEF2F6] sm:h-[132px]">
                <Image
                  src={image}
                  alt={imageAlt}
                  fill
                  loading="eager"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,17,32,0)_38%,rgba(7,17,32,0.30)_100%)]" />
              </div>
              <div className="px-3 py-3 sm:px-4 sm:py-4">
                <h3 className="truncate text-[16px] font-bold leading-[22px] text-[#15233B] transition group-hover:text-[#E7632B]">
                  {title}
                </h3>
                <p className="mt-1 text-[13px] font-medium leading-[18px] text-[#6B7280]">
                  {price}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedOffPlanProjectsSection({ projects }: { projects: any[] }) {
  const featuredProjects = projects.slice(0, 4);

  return (
    <section
      className="bg-[#F8FAFC] py-10 md:py-14"
      aria-labelledby="featured-off-plan-projects-heading"
    >
      <div className="custom-container">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="featured-off-plan-projects-heading"
            className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]"
          >
            مشاريع جديدة ومشاريع على الخارطة
          </h2>
          <Link
            href="/ar/projects"
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
          >
            عرض كل المشاريع
            <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
          </Link>
        </div>

        {featuredProjects.length ? (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featuredProjects.map((project, index) => (
              <ProjectCard
                key={project.id || project.slug || index}
                project={project}
              />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-[#E7E9EE] bg-white px-5 py-8 text-center text-[15px] font-semibold text-[#6B7280]">
            لا توجد مشاريع مميزة على الخارطة حاليا.
          </div>
        )}
      </div>
    </section>
  );
}

function SmartPropertyToolsSection() {
  return (
    <section
      className="bg-white py-10 md:py-14"
      aria-labelledby="smart-property-tools-heading"
    >
      <div className="custom-container">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="smart-property-tools-heading"
            className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]"
          >
            أدوات عقارية ذكية
          </h2>
          <Link
            href="/tools"
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
          >
            عرض جميع الأدوات
            <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
          {smartPropertyTools.map(
            ({ title, description, href, icon: Icon, badge }) => (
              <Link
                key={title}
                href={href}
                className={`group relative flex min-h-[178px] flex-col rounded-lg border bg-white p-4 shadow-[0_12px_26px_rgba(17,53,100,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_34px_rgba(17,53,100,0.13)] sm:min-h-[182px] sm:p-5 ${
                  badge
                    ? "border-[#E8B45B] ring-1 ring-[#F1D8AE]"
                    : "border-[#E7E9EE] hover:border-[#E8B45B]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  {badge ? (
                    <span className="rounded-full bg-[#42BCA3] px-3 py-1 text-[11px] font-bold leading-none text-white">
                      {badge}
                    </span>
                  ) : (
                    <span className="h-6" aria-hidden="true" />
                  )}
                  <ArrowRight
                    className="h-4 w-4 text-[#15233B] transition group-hover:-translate-x-0.5 group-hover:text-[#E7632B]"
                    strokeWidth={2.2}
                  />
                </div>

                <div className="mt-4 flex flex-1 flex-col items-center justify-center text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F4FAF8] text-[#42BCA3] ring-1 ring-[#D7EEE8]">
                    <Icon className="h-7 w-7" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-4 text-[15px] font-bold leading-[20px] text-[#15233B] transition group-hover:text-[#E7632B]">
                    {title}
                  </h3>
                  <p className="mt-2 text-[13px] font-medium leading-[19px] text-[#5F6B7A]">
                    {description}
                  </p>
                </div>
              </Link>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

function HomeServicesVideosSection({
  videos,
  services,
  servicesHubAvailable,
  videosHubAvailable,
}: {
  videos: IVideo[];
  services: HomeServiceLink[];
  servicesHubAvailable: boolean;
  videosHubAvailable: boolean;
}) {
  const featuredVideos = videos
    .filter((video): video is IVideo & { thumbnail: string } =>
      Boolean(getHomeCleanString(video.thumbnail)),
    )
    .slice(0, 6);
  const serviceLinks = services;
  const hasServices = serviceLinks.length > 0;
  const hasVideos = featuredVideos.length > 0;

  if (!hasServices && !hasVideos) return null;

  return (
    <section
      className="bg-[#F8FAFC] py-10 md:py-14"
      aria-labelledby="home-services-videos-heading"
    >
      <div className="custom-container">
        <div
          className={`grid gap-8 lg:items-start ${
            hasServices && hasVideos
              ? "lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]"
              : ""
          }`}
        >
          {hasServices ? (
            <div>
              <div className="flex items-center justify-between gap-4">
                <h2
                  id="home-services-videos-heading"
                  className="text-[18px] font-bold leading-[26px] text-[#111827] md:text-[20px] md:leading-[28px]"
                >
                  خدمات عقارية في الإمارات
                </h2>
                <span className="hidden text-[#113564] md:inline-flex">
                  <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
                </span>
              </div>

              <div className="mt-5 overflow-hidden rounded-lg border border-[#E7E9EE] bg-white shadow-[0_12px_26px_rgba(17,53,100,0.08)]">
                {serviceLinks.map(({ title, href, icon: Icon }) => (
                  <Link
                    key={title}
                    href={href}
                    className="group flex min-h-[48px] items-center gap-3 border-b border-[#EEF1F5] px-4 py-3 last:border-b-0 transition hover:bg-[#F8FBFF]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#EFF8FF] text-[#4C9AC7] ring-1 ring-[#D7EAF5]">
                      <Icon className="h-4 w-4" strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0 flex-1 line-clamp-2 text-[14px] font-bold leading-[19px] text-[#25324B] transition group-hover:text-[#E7632B]">
                      {title}
                    </span>
                    <ChevronRight
                      className="rtl-directional-icon h-4 w-4 shrink-0 text-[#15233B] transition group-hover:-translate-x-0.5 group-hover:text-[#E7632B]"
                      strokeWidth={2.1}
                    />
                  </Link>
                ))}
                {servicesHubAvailable ? (
                  <div className="px-4 py-3">
                    <Link
                      href="/ar/uae/services"
                      className="inline-flex h-10 w-full items-center justify-center rounded-md border border-[#E8B45B] bg-white px-4 text-[14px] font-bold text-[#D3A63C] transition hover:bg-[#D3A63C] hover:text-white"
                    >
                      جميع خدماتنا
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {hasVideos ? (
            <div>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-[18px] font-bold leading-[26px] text-[#111827] md:text-[20px] md:leading-[28px]">
                  رؤى وأدلة خبراء العقارات في الإمارات
                </h2>
                {videosHubAvailable ? (
                  <Link
                    href="/ar/uae/videos"
                    className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
                  >
                    عرض كل الفيديوهات
                    <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
                  </Link>
                ) : null}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {featuredVideos.map((video) => {
                  const durationLabel = formatCompactVideoDuration(
                    video.duration,
                  );
                  const videoHref = getHomeUaeVideoHref(
                    video,
                    videosHubAvailable,
                  );

                  if (!videoHref) return null;

                  return (
                    <Link
                      key={video.id}
                      href={videoHref}
                      className="group block"
                      aria-label={`مشاهدة ${video.title}`}
                    >
                      <div className="relative aspect-video overflow-hidden rounded-lg bg-[#071120] shadow-[0_10px_22px_rgba(17,53,100,0.08)] ring-1 ring-[#E7E9EE]">
                        <ImageComponent
                          src={video.thumbnail}
                          alt={
                            video.thumbnail_alt || video.title || "فيديو عقاري"
                          }
                          fill
                          loading="eager"
                          quality={75}
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 24vw"
                          className="object-contain transition duration-500 group-hover:scale-[1.02]"
                        />
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,13,26,0.08)_0%,rgba(4,13,26,0.16)_45%,rgba(4,13,26,0.62)_100%)]" />
                        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-sm">
                          <Heart className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#113564]/90 text-white shadow-[0_8px_22px_rgba(0,0,0,0.22)] ring-1 ring-white/30 transition group-hover:scale-105">
                          <Play
                            className="ml-0.5 h-5 w-5 fill-current"
                            strokeWidth={1.8}
                          />
                        </span>
                        <div className="absolute bottom-3 left-3 flex items-center gap-2 text-white">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/30 bg-black/30 backdrop-blur-sm">
                            <Clock3 className="h-3.5 w-3.5" strokeWidth={2} />
                          </span>
                          {durationLabel ? (
                            <span className="text-[13px] font-bold leading-none drop-shadow">
                              {durationLabel}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <h3 className="mt-3 line-clamp-2 text-[15px] font-bold leading-[20px] text-[#15233B] transition group-hover:text-[#E7632B]">
                        {video.title}
                      </h3>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function GatewayRealEstateSection() {
  return (
    <section
      className="bg-white py-10 md:py-14"
      aria-labelledby="gateway-real-estate-heading"
    >
      <div className="custom-container">
        <div className="grid gap-7 rounded-lg border border-[#E7E9EE] bg-white p-5 shadow-[0_16px_38px_rgba(17,53,100,0.08)] md:p-6 lg:grid-cols-[minmax(260px,330px)_minmax(0,1fr)_minmax(300px,410px)] lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#EEF2F6]">
            <Image
              src="/assets/images/Downtown.png"
              alt="أفق دبي وقت الغروب"
              fill
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 330px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,13,26,0.02)_0%,rgba(4,13,26,0.28)_100%)]" />
          </div>

          <div className="lg:px-2">
            <h2
              id="gateway-real-estate-heading"
              className="text-[22px] font-bold leading-[30px] text-[#111827] md:text-[26px] md:leading-[34px]"
            >
              لماذا تختار APIL Properties لعقارات الإمارات؟
            </h2>
            <p className="mt-4 text-[14px] font-medium leading-[23px] text-[#4B5563] md:text-[15px] md:leading-[25px]">
              تعمل APIL Properties كشركة وساطة عقارية في دبي، وتجمع بين
              التحليلات المدعومة بالذكاء الاصطناعي والخبرة الميدانية في السوق
              لتقديم معاملات عقارية أكثر كفاءة. من اختيار المشاريع على الخارطة
              ذات الإمكانات العالية إلى تسهيل صفقات إعادة البيع الجاهزة، نركز
              على التنفيذ الآمن والوصول إلى السوق وتحسين نتائج الاستثمار
              للمشترين المحليين والدوليين.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-4">
              {gatewayHighlights.map(({ title, icon: Icon }) => (
                <div key={title} className="flex min-w-0 items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#FFF7EF] text-[#E7A245] ring-1 ring-[#F3DEC3]">
                    <Icon className="h-5 w-5" strokeWidth={1.85} />
                  </span>
                  <span className="text-[12px] font-bold leading-[15px] text-[#25324B]">
                    {title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {gatewayGuideLinks.map(({ title, href }) => (
              <Link
                key={title}
                href={href}
                className="group flex min-h-[54px] items-center gap-3 rounded-lg border border-[#E7E9EE] bg-white px-4 py-3 shadow-[0_6px_16px_rgba(17,53,100,0.05)] transition hover:border-[#E8B45B] hover:shadow-[0_12px_24px_rgba(17,53,100,0.10)]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F7FAFC] text-[#8290A3] ring-1 ring-[#E6ECF3] transition group-hover:bg-[#FFF7EF] group-hover:text-[#E7A245]">
                  <Home className="h-4 w-4" strokeWidth={1.85} />
                </span>
                <span className="min-w-0 flex-1 text-[14px] font-bold leading-[19px] text-[#25324B] transition group-hover:text-[#E7632B]">
                  {title}
                </span>
                <ChevronRight
                  className="rtl-directional-icon h-4 w-4 shrink-0 text-[#15233B] transition group-hover:-translate-x-0.5 group-hover:text-[#E7632B]"
                  strokeWidth={2.1}
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustAndDreamCtaSection({ contactUs }: { contactUs: IContactUs }) {
  const whatsappNumber = contactUs?.whatsapp_number?.replace(/\D/g, "") || "";
  const phoneNumber = contactUs?.phone_number || "";

  return (
    <section
      className="bg-[#F8FAFC] py-10 md:py-14"
      aria-labelledby="trusted-agency-heading"
    >
      <div className="custom-container">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-lg bg-[#071C3A] p-6 text-white shadow-[0_16px_34px_rgba(7,28,58,0.18)] md:p-8">
            <div className="relative z-10">
              <h2
                id="trusted-agency-heading"
                className="text-[22px] font-bold leading-[30px] md:text-[26px] md:leading-[34px]"
              >
                شركة وساطة عقارية موثوقة
              </h2>
              <p className="mt-4 max-w-[620px] text-[14px] font-medium leading-[23px] text-white/78 md:text-[15px] md:leading-[25px]">
                أبيل العقارية شركة وساطة عقارية مسجلة لدى مؤسسة التنظيم العقاري
                (RERA) ومرخصة من دائرة التنمية الاقتصادية (DED)، وتقدم استشارات
                شفافة ورؤى قائمة على البيانات وحلولاً تركز على احتياجات العملاء،
                لدعم استثمارات عقارية آمنة في العقارات قيد الإنشاء والعقارات
                الجاهزة.
              </p>

              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {trustedAgencyStats.map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className="flex min-h-[118px] flex-col items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] px-3 py-4 text-center"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D3A63C]/45 bg-[#D3A63C]/10 text-[#D3A63C]">
                      <Icon className="h-6 w-6" strokeWidth={1.8} />
                    </span>
                    <span className="mt-3 text-[13px] font-bold leading-[17px] text-white">
                      {label}
                    </span>
                    <span className="mt-1 text-[12px] font-semibold leading-[16px] text-white/70">
                      {value}
                    </span>
                  </div>
                ))}

                <GoogleRatingTrustCard fallbackReviewUrl={googleReviewUrl} />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-lg border border-[#E7E9EE] bg-white p-6 shadow-[0_16px_34px_rgba(17,53,100,0.08)] md:p-8">
            <Image
              src="/assets/images/property1.webp"
              alt="تصميم داخلي لغرفة معيشة فاخرة"
              fill
              loading="eager"
              quality={75}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#FFFFFF_0%,rgba(255,255,255,0.96)_42%,rgba(255,255,255,0.72)_70%,rgba(255,255,255,0.32)_100%)]" />

            <div className="relative z-10 max-w-[390px]">
              <h2 className="text-[22px] font-bold leading-[30px] text-[#111827] md:text-[26px] md:leading-[34px]">
                هل أنت مستعد للعثور على عقار أحلامك؟
              </h2>
              <p className="mt-3 text-[14px] font-medium leading-[22px] text-[#4B5563] md:text-[15px] md:leading-[24px]">
                تحدث مع خبرائنا العقاريين واحصل على أفضل العروض اليوم.
              </p>

              <div className="mt-6 flex max-w-[310px] flex-col gap-3">
                <a
                  href={phoneNumber ? `tel:${phoneNumber}` : "/ar/uae/contact"}
                  className="inline-flex h-12 items-center gap-3 rounded-md bg-[#D3A63C] px-5 text-[14px] font-bold text-white shadow-[0_10px_22px_rgba(211,166,60,0.26)] transition hover:bg-[#bf9430]"
                >
                  <PhoneCall className="h-5 w-5" strokeWidth={2} />
                  تحدث مع خبير
                </a>
                <a
                  href={
                    whatsappNumber
                      ? `https://wa.me/${whatsappNumber}`
                      : "/ar/uae/contact"
                  }
                  target={whatsappNumber ? "_blank" : undefined}
                  rel={whatsappNumber ? "noreferrer" : undefined}
                  className="inline-flex h-12 items-center gap-3 rounded-md border border-[#E5EAF0] bg-white/92 px-5 text-[14px] font-bold text-[#25324B] shadow-[0_8px_18px_rgba(17,53,100,0.06)] transition hover:border-[#42BCA3] hover:text-[#159F86]"
                >
                  <MessageCircle
                    className="h-5 w-5 text-[#42BCA3]"
                    strokeWidth={2}
                  />
                  راسلنا عبر واتساب
                </a>
                <Link
                  href="/ar/ai-real-estate-agent"
                  className="inline-flex h-12 items-center gap-3 rounded-md border border-[#E5EAF0] bg-white/92 px-5 text-[14px] font-bold text-[#25324B] shadow-[0_8px_18px_rgba(17,53,100,0.06)] transition hover:border-[#113564] hover:text-[#113564]"
                >
                  <Bot className="h-5 w-5 text-[#113564]" strokeWidth={2} />
                  مستشار عقاري ذكي
                  <span className="ml-auto rounded-full bg-[#113564] px-2 py-1 text-[10px] font-bold leading-none text-white">
                    جديد
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DevelopersQuestionsSection({
  developers,
  questions,
  questionsHubAvailable,
}: {
  developers: IDeveloper[];
  questions: HomeQuestionLink[];
  questionsHubAvailable: boolean;
}) {
  const topDevelopers = developers
    .filter((developer) => developer?.developer_logo)
    .slice(0, 9);
  const questionLinks = questions;
  const hasDevelopers = topDevelopers.length > 0;
  const hasQuestions = questionLinks.length > 0;

  if (!hasDevelopers && !hasQuestions) return null;

  return (
    <section
      className="bg-[#F8FAFC] py-10 pb-14 md:py-14 md:pb-20"
      aria-labelledby="top-developers-heading"
    >
      <div className="custom-container">
        <div
          className={`grid gap-8 lg:items-start ${
            hasDevelopers && hasQuestions ? "lg:grid-cols-2" : ""
          }`}
        >
          {hasDevelopers ? (
            <div>
              <div className="flex items-center justify-between gap-4">
                <h2
                  id="top-developers-heading"
                  className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]"
                >
                  أفضل مطوري دبي
                </h2>
                <Link
                  href="/ar/uae/developers"
                  className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
                >
                  عرض كل المطورين
                  <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {topDevelopers.map((developer) => (
                  <Link
                    key={developer.id}
                    href={`/ar/uae/developers/${developer.slug}`}
                    className="group flex h-[104px] items-center justify-center rounded-lg border border-[#E7E9EE] bg-white px-4 shadow-[0_12px_26px_rgba(17,53,100,0.08)] transition hover:-translate-y-0.5 hover:border-[#E8B45B] hover:shadow-[0_18px_34px_rgba(17,53,100,0.13)]"
                  >
                    <ImageComponent
                      src={developer.developer_logo || ""}
                      alt={
                        developer.developer_logo_alt ||
                        developer.name ||
                        "شعار المطور"
                      }
                      width={160}
                      height={58}
                      loading="eager"
                      quality={75}
                      className="max-h-[48px] w-auto max-w-[150px] object-contain grayscale transition group-hover:grayscale-0"
                    />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {hasQuestions ? (
            <div>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]">
                  أسئلة شائعة حول عقارات الإمارات
                </h2>
                {questionsHubAvailable ? (
                  <Link
                    href="/ar/uae/questions"
                    className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
                  >
                    عرض كل الأسئلة
                    <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
                  </Link>
                ) : null}
              </div>

              <div className="mt-5 overflow-hidden rounded-lg border border-[#E7E9EE] bg-white shadow-[0_12px_26px_rgba(17,53,100,0.08)]">
                {questionLinks.map(({ title, href }) => (
                  <Link
                    key={title}
                    href={href}
                    className="group flex min-h-[54px] items-center gap-3 border-b border-[#EEF1F5] py-3 pl-4 pr-16 last:border-b-0 transition hover:bg-[#F8FBFF] sm:pr-4"
                  >
                    <span className="min-w-0 flex-1 text-[14px] font-bold leading-[19px] text-[#25324B] transition group-hover:text-[#E7632B]">
                      {title}
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F7FAFC] text-[#25324B] ring-1 ring-[#E6ECF3] transition group-hover:bg-[#FFF7EF] group-hover:text-[#E7A245]">
                      <ChevronRight
                        className="rtl-directional-icon h-4 w-4"
                        strokeWidth={2.1}
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export const revalidate = 7200;

// generate metadata for  الرئيسية Page
export async function generateMetadata(): Promise<Metadata> {
  const resHomePage = await CachedFetchAr<IHomePageResponse>("homepage", 0);
  const homePageData = resHomePage.data[0];

  return {
    title: homePageData?.seo_data?.meta_title,
    description: homePageData?.seo_data?.meta_description,
    keywords: homePageData?.seo_data?.meta_keyword,
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}`,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}`,
      },
    },
  };
}

export default async function HeroSection() {
  const resPropertyTypes = await CachedFetchAr<IPropertyType[]>(
    "property-types",
    0,
  );

  // Find Rent Property Type ID
  const PropertyRent = resPropertyTypes.find(
    (type) => type.name.toLowerCase() === "rent",
  );
  const PropertyRentID = PropertyRent ? PropertyRent.id : null;
  const PropertyResale = resPropertyTypes.find(
    (type) => type.name.toLowerCase() === "resale",
  );
  const PropertyResaleID = PropertyResale ? PropertyResale.id : 5;

  const uaeCountryId = (await resolveCountryIdFromSlug("uae", "ar")) ?? 1;
  const greeceCountryId = await resolveCountryIdFromSlug("greece", "ar");
  const uaeCountryFilter = `&filter[country_id]=${uaeCountryId}`;
  const greeceCountryFilter = greeceCountryId
    ? `&filter[country_id]=${greeceCountryId}`
    : "";

  // Second batch: fetch the datasets used by the redesigned homepage sections.
  const [
    resPropertyTypeRent,
    resPropertyTypeLuxury,
    resDevelopers,
    resContactUs,
    resVideos,
    resProjects,
    resSaleProperties,
    resResaleProperties,
    resGreeceProperties,
    resCities,
    resTopCommunities,
    resUaeServices,
    resDubaiQuestions,
  ] = await Promise.all([
    CachedFetchAr<IPropertyResponse>(
      `properties?filter[property_type_id]=${PropertyRentID}${uaeCountryFilter}`,
      3600,
    ).catch(() => ({ data: [] } as any)),
    CachedFetchAr<IPropertyResponse>(
      `properties?filter[luxury]=1${uaeCountryFilter}`,
      0,
    ).catch(() => ({ data: [] } as any)),
    CachedFetchAr<IDeveloperResponse>("developers", 0).catch(() => ({ data: [] } as any)),
    CachedFetchAr<IContactUsResponse>("contact-us", 0).catch(() => ({ data: {} } as any)),
    CachedFetchAr<IVideoResponse>(
      "videos?filter[country.slug]=uae&per_page=6",
      0,
    ).catch(() => ({ data: [] } as any)),
    CachedFetchAr<{ data: any[] }>("projects", 0).catch(() => ({ data: [] })),
    CachedFetchAr<Pick<IPropertyResponse, "data">>(
      `properties?per_page=6&filter[property_type_ids]=2,5${uaeCountryFilter}`,
      3600,
    ).catch(() => ({ data: [] })),
    CachedFetchAr<Pick<IPropertyResponse, "data">>(
      `properties?per_page=6&filter[property_type_id]=${PropertyResaleID}${uaeCountryFilter}`,
      3600,
    ).catch(() => ({ data: [] })),
    greeceCountryFilter
      ? CachedFetchAr<Pick<IPropertyResponse, "data">>(
          `properties?per_page=6${greeceCountryFilter}`,
          3600,
        ).catch(() => ({ data: [] }))
      : Promise.resolve({ data: [] }),
    CachedFetchAr<ICountryCitiesResponse>("cities?per_page=500", 0).catch(
      () => ({
        data: [],
      }),
    ),
    CachedFetchAr<HomeCommunityResponse>(
      "community-areas?filter[city_slug]=dubai&per_page=8",
      0,
    ).catch(() => ({ data: [] })),
    CachedFetchAr<ICountryServiceListingResponse>(
      "services?filter[country.slug]=uae&per_page=7",
      0,
    ).catch(() => ({ data: [] })),
    fetchQuestionPreviewItems({
      countrySlug: "uae",
      categorySlug: "apil-properties",
      perPage: 6,
      locale: "ar",
      scopeByLocation: false,
    }).catch(() => []),
  ]);

  const rentProperties: IProperty[] = resPropertyTypeRent.data;
  const luxuryProperties: IProperty[] = resPropertyTypeLuxury.data;

  // Process Videos
  const videos: IVideo[] = Array.isArray(resVideos.data) ? resVideos.data : [];
  const uaeServicesHubAvailable = Boolean(resUaeServices.data?.length);
  const uaeVideosHubAvailable = videos.length > 0;
  const uaeQuestionsHubAvailable = resDubaiQuestions.length > 0;

  // Process Projects
  const projectsList: any[] = Array.isArray(resProjects.data)
    ? resProjects.data
    : [];
  const saleProperties: IProperty[] = Array.isArray(resSaleProperties.data)
    ? resSaleProperties.data
    : [];
  const resaleProperties: IProperty[] = Array.isArray(resResaleProperties.data)
    ? resResaleProperties.data
    : [];
  const greeceProperties: IProperty[] = Array.isArray(resGreeceProperties.data)
    ? resGreeceProperties.data
    : [];
  const homeCities = Array.isArray(resCities.data) ? resCities.data : [];
  const homeCommunities = Array.isArray(resTopCommunities.data)
    ? resTopCommunities.data
    : [];
  const [publishedCitySlugs, publishedCommunitySlugs] = await Promise.all([
    getPublishedHomeCitySlugs(homeCities),
    getPublishedHomeCommunitySlugs(homeCommunities),
  ]);
  const uaeMarketCards = buildUaePropertyMarketCards(
    homeCities,
    publishedCitySlugs,
  );
  const topDubaiCommunities = buildTopDubaiCommunityCards(
    homeCommunities,
    publishedCommunitySlugs,
  );
  const uaeServiceLinks = buildHomeServiceLinks(
    Array.isArray(resUaeServices.data) ? resUaeServices.data : [],
  );
  const dubaiQuestionLinks = buildHomeQuestionLinks(resDubaiQuestions);

  // Process Other Data
  const developers: IDeveloper[] = resDevelopers.data;
  const contactUs: IContactUs = resContactUs.data[0];

  const homeSchemaBaseUrl = (
    process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"
  ).replace(/\/+$/, "");

  return (
    <>
      <RealEstateAgentSchema
        contactUs={contactUs}
        includeLocalBusiness
      />
      <SchemaScript
        id="home-page-website-schema-ar"
        schema={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${homeSchemaBaseUrl}#website`,
          name: "APIL Properties",
          description:
            "APIL Properties هي شركة وساطة عقارية في دبي متخصصة في مبيعات العقارات والمشاريع قيد الإنشاء وعقارات إعادة البيع والإيجارات وخدمات الاستثمار العقاري.",
          url: homeSchemaBaseUrl,
          publisher: {
            "@id": `${(
              process.env.NEXT_PUBLIC_DOMAIN_BASE_URL ||
              "https://www.apilproperties.com"
            ).replace(/\/+$/, "")}/#organization`,
          },
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${homeSchemaBaseUrl}/search?query={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }}
      />
      {/* schemas end */}

      {/* Hero Section */}
      <PremiumHomeHero />

      {/* Floating Search */}
      <div className="relative z-[100] mx-auto w-full px-4 mt-[-34px] md:mt-[-58px]">
        <Searchtab />
      </div>

      <HomeIntroSection uaeVideosHubAvailable={uaeVideosHubAvailable} />

      <ExploreDubaiRealEstateSection />

      <ExploreUaePropertyMarketsSection cards={uaeMarketCards} />

      <ExploreTopDubaiCommunitiesSection cards={topDubaiCommunities} />

      <section className="bg-white py-10 md:py-14">
        <div className="custom-container">
          <HomePropertyTabs
            saleProperties={saleProperties}
            rentProperties={rentProperties}
            luxuryProperties={luxuryProperties}
          />
        </div>
      </section>

      {resaleProperties.length > 0 && (
        <HomeCountryPropertySection
          title="اعثر على عقارات إعادة بيع جاهزة في الإمارات"
          properties={resaleProperties}
          href="/ar/uae/resale"
          linkLabel="عرض عقارات إعادة البيع في الإمارات"
        />
      )}

      {greeceProperties.length > 0 && (
        <HomeCountryPropertySection
          title="امتلك مسكنا فاخرا في اليونان"
          properties={greeceProperties}
          href="/ar/greece/sale"
          linkLabel="عرض عقارات اليونان"
        />
      )}

      <FeaturedOffPlanProjectsSection projects={projectsList} />

      <SmartPropertyToolsSection />

      <HomeServicesVideosSection
        videos={videos}
        services={uaeServiceLinks}
        servicesHubAvailable={uaeServicesHubAvailable}
        videosHubAvailable={uaeVideosHubAvailable}
      />

      <GatewayRealEstateSection />

      <TrustAndDreamCtaSection contactUs={contactUs} />

      <GoogleReviewsTestimonialsSection fallbackReviewUrl={googleReviewUrl} />

      <DevelopersQuestionsSection
        developers={developers}
        questions={dubaiQuestionLinks}
        questionsHubAvailable={uaeQuestionsHubAvailable}
      />
    </>
  );
}
