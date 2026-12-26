import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountryImageCard,
  CountryInternalLinkItem,
  CountrySeoBlock,
} from "./countries";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";

export interface CityIntentImageCard {
  title: string;
  href: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
}

export interface CityPageData {
  slug: string;
  countrySlug: string;
  countryName: string;
  countryShortName: string;
  name: string;
  route: string;
  hero: {
    title: string;
    tagline: string;
    image: string;
    imageAlt: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  intents: CityIntentImageCard[];
  communities: CountryImageCard[];
  projectsHeading: string;
  projectsEndpoint: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  internalLinks: CountryInternalLinkItem[];
  faqs: CountryFAQItem[];
  cta: {
    title: string;
    description: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
}

interface CreateUaeCityOptions {
  slug: string;
  name: string;
  heroImage: string;
  heroImageAlt: string;
  communities: CountryImageCard[];
}

const cityIntentImages = {
  sale: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80",
  offPlan:
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80",
  resale:
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
};

function createUaeCity({
  slug,
  name,
  heroImage,
  heroImageAlt,
  communities,
}: CreateUaeCityOptions): CityPageData {
  const route = `/uae/${slug}`;
  const cityCommunities = communities.map((community) => {
    const communitySlug = community.href.split("/").filter(Boolean).pop();

    return {
      ...community,
      href: communitySlug
        ? `${route}/communities/${communitySlug}`
        : `${route}/communities`,
    };
  });

  return {
    slug,
    countrySlug: "uae",
    countryName: "الإمارات العربية المتحدة",
    countryShortName: "الإمارات",
    name,
    route,
    hero: {
      title: `العقارات في ${name}`,
      tagline: "اكتشف. استثمر. اسكن.",
      image: heroImage,
      imageAlt: heroImageAlt,
    },
    seo: {
      title: `العقارات في ${name} | العقارات والمجتمعات والمشاريع`,
      description: `استكشف العقارات في ${name} مع APIL Properties. تصفح مشاريع على الخارطة ومنازل إعادة البيع وأنواع العقارات وأفضل المجتمعات وفرص الاستثمار.`,
      keywords: `العقارات في ${name}, عقارات في ${name}, مشاريع على الخارطة في ${name}, مجتمعات ${name}, عقارات للبيع في ${name}`,
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: "الإمارات", href: "/uae" },
      { label: name, href: route },
    ],
    intents: [
      {
        title: `عقارات للبيع في ${name}`,
        href: `${route}/sale`,
        image: cityIntentImages.sale,
        imageAlt: `عقارات للبيع في ${name}`,
        ctaLabel: "استكشف الآن",
      },
      {
        title: `عقارات على الخارطة في ${name}`,
        href: `${route}/offplan`,
        image: cityIntentImages.offPlan,
        imageAlt: `أفق ${name} ومشاريع على الخارطة`,
        ctaLabel: "استكشف الآن",
      },
      {
        title: `عقارات إعادة البيع في ${name}`,
        href: `${route}/resale`,
        image: cityIntentImages.resale,
        imageAlt: `منازل جاهزة في ${name}`,
        ctaLabel: "استكشف الآن",
      },
    ],
    communities: cityCommunities,
    projectsHeading: "مشاريع مميزة على الخارطة",
    projectsEndpoint: "projects?filter[city_id]={cityId}&per_page=4",
    seoBlocks: [
      {
        title: `استكشف العقارات في ${name}`,
        body: `تقدم ${name} مزيجا من المجتمعات القائمة والإطلاقات على الخارطة ومنازل إعادة البيع للمشترين والمستثمرين والمقيمين. تجمع هذه الصفحة مسارات البحث الرئيسية في مركز مدينة جاهز لمحركات البحث.`,
      },
      {
        title: `مركز مدينة ديناميكي لـ ${name}`,
        body: `يعتمد قالب المدينة على بيانات قابلة لإعادة الاستخدام وأقسام APIL UI وروابط تنقل منظمة وأسئلة شائعة وروابط داخلية وخلاصات مشاريع. يمكن لنفس البنية دعم أبوظبي والشارقة ورأس الخيمة وعجمان والفجيرة وأم القيوين دون تكرار كود التخطيط.`,
      },
    ],
    internalLinks: [
      {
        label: `عقارات للبيع في ${name}`,
        href: `${route}/sale`,
        description: `تصفح الشقق والفلل والتاون هاوس للبيع في ${name}.`,
      },
      {
        label: `عقارات على الخارطة في ${name}`,
        href: `${route}/offplan`,
        description: `استكشف الإطلاقات الجديدة ومشاريع خطط الدفع في ${name}.`,
      },
      {
        label: `عقارات إعادة البيع في ${name}`,
        href: `${route}/resale`,
        description: `اعثر على عقارات جاهزة وشبه جاهزة في ${name}.`,
      },
      {
        label: `مجتمعات ${name}`,
        href: `${route}/communities`,
        description: `استكشف المجتمعات الشهيرة ومناطق نمط الحياة في ${name}.`,
      },
      {
        label: `مطورو ${name}`,
        href: `${route}/developers`,
        description: `اعرض المطورين والمشاريع النشطة في ${name}.`,
      },
    ],
    faqs: [
      {
        id: `${slug}-faq-1`,
        question: `هل ${name} مناسبة للاستثمار العقاري؟`,
        answer: `يمكن أن تناسب ${name} أهدافا استثمارية مختلفة حسب الميزانية والمجتمع ونوع العقار وموعد التسليم وطلب المشترين.`,
      },
      {
        id: `${slug}-faq-2`,
        question: `هل يمكن للأجانب شراء عقار في ${name}؟`,
        answer:
          "يمكن للمشترين الأجانب شراء العقارات في مناطق التملك الحر المحددة في الإمارات، وفقا للقواعد المطبقة على الموقع والمشروع المختارين.",
      },
      {
        id: `${slug}-faq-3`,
        question: "هل يمكن لهذا القالب دعم مدن إماراتية أخرى؟",
        answer:
          "نعم. تعتمد الصفحة على بيانات المدينة ومكونات قابلة لإعادة الاستخدام، لذلك يمكن لكل مسار مدينة استخدام نفس الواجهة مع محتوى رئيسي ومجتمعات ومشاريع وأقسام SEO مختلفة.",
      },
    ],
    cta: {
      title: `تحتاج مساعدة في اختيار عقار في ${name}؟`,
      description: `أخبر APIL بميزانيتك ونمط الحياة المفضل وهدفك الاستثماري. سيساعدك مستشارونا في اختيار المجتمعات والمشاريع المناسبة في ${name}.`,
      primaryLabel: "تحدث إلى مستشار",
      primaryHref: "/ar/uae/contact",
      secondaryLabel: "عرض العقارات",
      secondaryHref: "/properties",
    },
  };
}

export const cityPages: Record<string, Record<string, CityPageData>> = {
  uae: {
    dubai: createUaeCity({
      slug: "dubai",
      name: "دبي",
      heroImage:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "أفق دبي عند الغروب",
      communities: [
        {
          title: "دبي مارينا",
          href: "/uae/dubai/communities/dubai-marina",
          image: "/assets/images/Dubai Marina.png",
          imageAlt: "أفق دبي مارينا",
          meta: "أكثر من 14,000 عقار",
          description: "ابتداء من 1.8 مليون درهم",
        },
        {
          title: "نخلة جميرا",
          href: "/uae/dubai/communities/palm-jumeirah",
          image: "/assets/images/palmjumeirah.png",
          imageAlt: "منظر جوي لنخلة جميرا",
          meta: "أكثر من 8,900 عقار",
          description: "ابتداء من 2.5 مليون درهم",
        },
        {
          title: "الخليج التجاري",
          href: "/uae/dubai/communities/business-bay",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "أفق الخليج التجاري",
          meta: "أكثر من 7,500 عقار",
          description: "ابتداء من 1.1 مليون درهم",
        },
        {
          title: "قرية جميرا الدائرية",
          href: "/uae/dubai/communities/jvc",
          image: "/assets/images/Downtown.png",
          imageAlt: "مجتمع قرية جميرا الدائرية",
          meta: "أكثر من 6,300 عقار",
          description: "ابتداء من 600 ألف درهم",
        },
      ],
    }),
    "abu-dhabi": createUaeCity({
      slug: "abu-dhabi",
      name: "أبوظبي",
      heroImage:
        "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "أفق أبوظبي والواجهة البحرية",
      communities: [
        {
          title: "جزيرة السعديات",
          href: "/uae/abu-dhabi/communities/saadiyat-island",
          image: "/assets/images/community-project.png",
          imageAlt: "واجهة جزيرة السعديات البحرية",
          meta: "أكثر من 5,000 عقار",
          description: "ابتداء من 1.9 مليون درهم",
        },
        {
          title: "جزيرة ياس",
          href: "/uae/abu-dhabi/communities/yas-island",
          image: "/assets/images/Dubai Hills1.png",
          imageAlt: "مجتمع جزيرة ياس",
          meta: "أكثر من 4,500 عقار",
          description: "ابتداء من 1.2 مليون درهم",
        },
        {
          title: "جزيرة الريم",
          href: "/uae/abu-dhabi/communities/al-reem-island",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "أفق جزيرة الريم",
          meta: "أكثر من 6,000 عقار",
          description: "ابتداء من 850 ألف درهم",
        },
        {
          title: "شاطئ الراحة",
          href: "/uae/abu-dhabi/communities/al-raha-beach",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "واجهة شاطئ الراحة البحرية",
          meta: "أكثر من 3,200 عقار",
          description: "ابتداء من 1.1 مليون درهم",
        },
      ],
    }),
    sharjah: createUaeCity({
      slug: "sharjah",
      name: "الشارقة",
      heroImage:
        "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "أفق مدينة الشارقة",
      communities: [
        {
          title: "الجادة",
          href: "/uae/sharjah/communities/aljada",
          image: "/assets/images/community-project.png",
          imageAlt: "مجتمع الجادة",
          meta: "أكثر من 4,000 عقار",
          description: "ابتداء من 500 ألف درهم",
        },
        {
          title: "جزيرة مريم",
          href: "/uae/sharjah/communities/maryam-island",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "واجهة جزيرة مريم البحرية",
          meta: "أكثر من 2,000 عقار",
          description: "ابتداء من 650 ألف درهم",
        },
        {
          title: "مدينة تلال",
          href: "/uae/sharjah/communities/tilal-city",
          image: "/assets/images/Dubai Hills1.png",
          imageAlt: "مجتمع مدينة تلال",
          meta: "أكثر من 1,800 عقار",
          description: "ابتداء من 750 ألف درهم",
        },
        {
          title: "مويلح",
          href: "/uae/sharjah/communities/muwaileh",
          image: "/assets/images/Downtown.png",
          imageAlt: "منطقة مويلح السكنية",
          meta: "أكثر من 2,500 عقار",
          description: "ابتداء من 400 ألف درهم",
        },
      ],
    }),
    "ras-al-khaimah": createUaeCity({
      slug: "ras-al-khaimah",
      name: "رأس الخيمة",
      heroImage:
        "https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "واجهة رأس الخيمة والجبال",
      communities: [
        {
          title: "جزيرة المرجان",
          href: "/uae/ras-al-khaimah/communities/al-marjan-island",
          image: "/assets/images/palmjumeirah.png",
          imageAlt: "واجهة جزيرة المرجان البحرية",
          meta: "أكثر من 1,600 عقار",
          description: "ابتداء من 850 ألف درهم",
        },
        {
          title: "ميناء العرب",
          href: "/uae/ras-al-khaimah/communities/mina-al-arab",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "مجتمع ميناء العرب",
          meta: "أكثر من 1,200 عقار",
          description: "ابتداء من 700 ألف درهم",
        },
        {
          title: "قرية الحمراء",
          href: "/uae/ras-al-khaimah/communities/al-hamra-village",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "قرية الحمراء",
          meta: "أكثر من 900 عقار",
          description: "ابتداء من 650 ألف درهم",
        },
        {
          title: "وسط رأس الخيمة",
          href: "/uae/ras-al-khaimah/communities/rak-central",
          image: "/assets/images/community-project.png",
          imageAlt: "وسط رأس الخيمة",
          meta: "أكثر من 600 عقار",
          description: "ابتداء من 550 ألف درهم",
        },
      ],
    }),
    ajman: createUaeCity({
      slug: "ajman",
      name: "عجمان",
      heroImage:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "واجهة عجمان السكنية البحرية",
      communities: [
        {
          title: "وسط عجمان",
          href: "/uae/ajman/communities/ajman-downtown",
          image: "/assets/images/Downtown.png",
          imageAlt: "وسط عجمان",
          meta: "أكثر من 2,000 عقار",
          description: "ابتداء من 350 ألف درهم",
        },
        {
          title: "النعيمية",
          href: "/uae/ajman/communities/al-nuaimiya",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "النعيمية",
          meta: "أكثر من 1,400 عقار",
          description: "ابتداء من 300 ألف درهم",
        },
        {
          title: "الراشدية",
          href: "/uae/ajman/communities/al-rashidiya",
          image: "/assets/images/community-project.png",
          imageAlt: "الراشدية",
          meta: "أكثر من 1,100 عقار",
          description: "ابتداء من 320 ألف درهم",
        },
        {
          title: "مدينة الإمارات",
          href: "/uae/ajman/communities/emirates-city",
          image: "/assets/images/Dubai Hills1.png",
          imageAlt: "مدينة الإمارات",
          meta: "أكثر من 900 عقار",
          description: "ابتداء من 280 ألف درهم",
        },
      ],
    }),
    fujairah: createUaeCity({
      slug: "fujairah",
      name: "الفجيرة",
      heroImage:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "ساحل الفجيرة والجبال",
      communities: [
        {
          title: "شاطئ الفجيرة",
          href: "/uae/fujairah/communities/fujairah-beach",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "شاطئ الفجيرة",
          meta: "أكثر من 700 عقار",
          description: "ابتداء من 650 ألف درهم",
        },
        {
          title: "الفصيل",
          href: "/uae/fujairah/communities/al-faseel",
          image: "/assets/images/community-project.png",
          imageAlt: "الفصيل",
          meta: "أكثر من 500 عقار",
          description: "ابتداء من 500 ألف درهم",
        },
        {
          title: "وسط المدينة",
          href: "/uae/fujairah/communities/fujairah-town-centre",
          image: "/assets/images/Downtown.png",
          imageAlt: "وسط مدينة الفجيرة",
          meta: "أكثر من 450 عقار",
          description: "ابتداء من 420 ألف درهم",
        },
        {
          title: "دبا",
          href: "/uae/fujairah/communities/dibba",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "دبا الفجيرة",
          meta: "أكثر من 350 عقار",
          description: "ابتداء من 480 ألف درهم",
        },
      ],
    }),
    "umm-al-quwain": createUaeCity({
      slug: "umm-al-quwain",
      name: "أم القيوين",
      heroImage:
        "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "مشهد واجهة أم القيوين البحرية",
      communities: [
        {
          title: "السلامة",
          href: "/uae/umm-al-quwain/communities/al-salamah",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "السلامة",
          meta: "أكثر من 300 عقار",
          description: "ابتداء من 450 ألف درهم",
        },
        {
          title: "الرملة",
          href: "/uae/umm-al-quwain/communities/al-ramlah",
          image: "/assets/images/community-project.png",
          imageAlt: "الرملة",
          meta: "أكثر من 250 عقار",
          description: "ابتداء من 420 ألف درهم",
        },
        {
          title: "الإمارات الحديثة",
          href: "/uae/umm-al-quwain/communities/emirates-modern",
          image: "/assets/images/Downtown.png",
          imageAlt: "الإمارات الحديثة",
          meta: "أكثر من 200 عقار",
          description: "ابتداء من 390 ألف درهم",
        },
        {
          title: "مارينا أم القيوين",
          href: "/uae/umm-al-quwain/communities/uaq-marina",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "مارينا أم القيوين",
          meta: "أكثر من 180 عقار",
          description: "ابتداء من 520 ألف درهم",
        },
      ],
    }),
  },
};

export function getCityPage(countrySlug: string, citySlug: string) {
  return cityPages[countrySlug.toLowerCase()]?.[citySlug.toLowerCase()];
}

export function getCityPageStaticParams() {
  return Object.entries(cityPages).flatMap(([country, cities]) =>
    Object.keys(cities).map((city) => ({ country, city })),
  );
}
