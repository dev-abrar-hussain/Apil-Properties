export type CountryPropertyIcon =
  | "apartments"
  | "villas"
  | "townhouses"
  | "penthouses"
  | "mansions";

export interface CountryBreadcrumbItem {
  label: string;
  href: string;
}

export interface CountryFAQItem {
  id: number | string;
  question: string;
  answer: string;
}

export interface CountryInternalLinkItem {
  label: string;
  href: string;
  description?: string;
}

export interface CountryImageCard {
  title: string;
  href: string;
  image: string;
  imageAlt: string;
  meta?: string;
  description?: string;
}

export interface CountryIntentCard {
  title: string;
  count: string;
  href: string;
  ctaLabel: string;
  tone: "green" | "peach" | "blue" | "gold";
}

export interface CountryPropertyType {
  title: string;
  href: string;
  icon?: CountryPropertyIcon;
  image?: string;
  imageAlt?: string;
}

export interface CountrySeoBlock {
  title: string;
  body: string;
}

export interface OffPlanCountryData {
  route: string;
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  filters: string[];
  projectsHeading: string;
  projectsFallbackCount: string;
  projectsEndpoint: string;
  developersHeading: string;
  developersEndpoint: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: {
    content: string;
    image?: string;
    imageAlt?: string;
  }[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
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

export interface ResaleCountryData {
  route: string;
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  filters: string[];
  propertiesHeading: string;
  propertiesFallbackCount: string;
  topCommunitiesHeading: string;
  topCommunities: {
    title: string;
    listings: string;
    href: string;
  }[];
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: {
    content: string;
    image?: string;
    imageAlt?: string;
  }[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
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

export interface CountryPageData {
  slug: string;
  countryId?: number;
  countryName: string;
  shortName: string;
  route: string;
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    tabs: string[];
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  cities: CountryImageCard[];
  intents: CountryIntentCard[];
  featuredProjects: CountryImageCard[];
  featuredProjectsEndpoint: string;
  communities: CountryImageCard[];
  seoBlocks: CountrySeoBlock[];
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
  offPlan: OffPlanCountryData;
  resale: ResaleCountryData;
}

export const countryPages: Record<string, CountryPageData> = {
  uae: {
    slug: "uae",
    countryName: "الإمارات العربية المتحدة",
    shortName: "الإمارات",
    route: "/uae",
    hero: {
      title: "اعثر على عقارك المثالي في الإمارات",
      description:
        "استكشف آلاف العقارات للشراء أو الإيجار أو الاستثمار في الإمارات.",
      image:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
      imageAlt: "أفق دبي وقت الغروب ممثلا لعقارات الإمارات",
      tabs: ["شراء", "إعادة البيع", "على الخارطة"],
    },
    seo: {
      title: "عقارات في الإمارات | شراء وإيجار وعقارات على الخارطة",
      description:
        "استكشف عقارات الإمارات في دبي وأبوظبي والشارقة ورأس الخيمة. تصفح المشاريع على الخارطة ومنازل إعادة البيع والإيجارات وأنواع العقارات والمجتمعات والمدن.",
      keywords:
        "عقارات في الإمارات, عقارات الإمارات, شراء عقار الإمارات, إيجار عقار الإمارات, عقارات على الخارطة الإمارات",
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: "الإمارات", href: "/uae" },
    ],
    cities: [
      {
        title: "دبي",
        href: "/uae/dubai",
        image: "/assets/images/Downtown.png",
        imageAlt: "أفق دبي",
        meta: "أكثر من 120,000 عقار",
        description: "ابتداء من 600 ألف درهم",
      },
      {
        title: "أبوظبي",
        href: "/uae/abu-dhabi",
        image: "/assets/images/CommunityImage.png",
        imageAlt: "أفق الواجهة البحرية في أبوظبي",
        meta: "أكثر من 45,000 عقار",
        description: "ابتداء من 800 ألف درهم",
      },
      {
        title: "الشارقة",
        href: "/uae/sharjah",
        image: "/assets/images/community-project.png",
        imageAlt: "واجهة مدينة الشارقة البحرية",
        meta: "أكثر من 18,000 عقار",
        description: "ابتداء من 300 ألف درهم",
      },
      {
        title: "رأس الخيمة",
        href: "/uae/ras-al-khaimah",
        image: "/assets/images/palmjumeirah.png",
        imageAlt: "مجتمعات رأس الخيمة على الواجهة البحرية",
        meta: "أكثر من 4,000 عقار",
        description: "ابتداء من 500 ألف درهم",
      },
    ],
    intents: [
      {
        title: "عقارات للبيع في الإمارات",
        count: "تصفح العقارات الجاهزة والاستثمارية",
        href: "/uae/sale",
        ctaLabel: "استكشف الآن",
        tone: "gold",
      },
      {
        title: "عقارات على الخارطة",
        count: "اكتشف فرص الإطلاق الجديدة",
        href: "/uae/offplan",
        ctaLabel: "استكشف الآن",
        tone: "green",
      },
      {
        title: "عقارات إعادة البيع",
        count: "قارن عقارات إعادة البيع الجاهزة",
        href: "/uae/resale",
        ctaLabel: "استكشف الآن",
        tone: "peach",
      },
    ],
    featuredProjects: [
      {
        title: "أبراج بالم بيتش (Palm Beach Towers)",
        href: "/projects/palm-beach-towers",
        image: "/assets/images/Palm jumeirah.png",
        imageAlt: "مشروع Palm Beach Towers على الواجهة البحرية",
        description: "ابتداء من 2.0 مليون درهم",
      },
      {
        title: "ذا فالي (The Valley)",
        href: "/projects/the-valley",
        image: "/assets/images/grand-polo.webp",
        imageAlt: "مجتمع The Valley الرئيسي",
        description: "ابتداء من 1.6 مليون درهم",
      },
      {
        title: "بن غاطي كوف (Binghatti Cove)",
        href: "/projects/binghatti-cove",
        image: "/assets/images/project4.png",
        imageAlt: "برج Binghatti Cove",
        description: "ابتداء من 1.2 مليون درهم",
      },
      {
        title: "جزر داماك (DAMAC Islands)",
        href: "/projects/damac-islands",
        image: "/assets/images/Dubai Hills1.png",
        imageAlt: "مجتمع DAMAC Islands على الواجهة البحرية",
        description: "ابتداء من 1.8 مليون درهم",
      },
    ],
    featuredProjectsEndpoint: "projects?per_page=4",
    communities: [
      {
        title: "Dubai Marina",
        href: "/uae/dubai/communities/dubai-marina",
        image: "/assets/images/Dubai Marina.png",
        imageAlt: "مجتمع دبي مارينا",
        meta: "معيشة على الواجهة البحرية",
        description: "شقق وبنتهاوس ومنازل مارينا",
      },
      {
        title: "Palm Jumeirah",
        href: "/uae/dubai/communities/palm-jumeirah",
        image: "/assets/images/palmjumeirah.png",
        imageAlt: "مجتمع نخلة جميرا",
        meta: "مجتمع جزيرة فاخر",
        description: "فلل ومساكن بعلامات فاخرة ومنازل شاطئية",
      },
      {
        title: "Business Bay",
        href: "/uae/dubai/communities/business-bay",
        image: "/assets/images/CommunityImage.png",
        imageAlt: "أفق الخليج التجاري",
        meta: "منطقة مركزية في دبي",
        description: "شقق استثمارية قرب وسط مدينة دبي",
      },
    ],
    seoBlocks: [
      {
        title: "استكشف عقارات الإمارات حسب المدينة والهدف ونوع العقار",
        body: "يشمل سوق العقارات في الإمارات مجتمعات قائمة ومشاريع رئيسية جديدة ومناطق على الواجهة البحرية وإطلاقات على الخارطة موجهة للاستثمار. تجمع هذه الصفحة اكتشاف المدن والأهداف وأنواع العقارات والمشاريع ضمن مركز دولة واحد جاهز للسيو.",
      },
      {
        title: "مركز دولة قابل للتوسع للأسواق المستقبلية",
        body: "يمكن للبنية نفسها دعم السعودية واليونان وجورجيا وإسبانيا والمملكة المتحدة وأسواق APIL الأخرى من خلال استبدال بيانات الدولة مع الحفاظ على واجهة موحدة ومسارات تنقل وأسئلة شائعة وروابط داخلية وأقسام دعوة لاتخاذ إجراء.",
      },
    ],
    internalLinks: [
      {
        label: "عقارات على الخارطة في الإمارات",
        href: "/uae/offplan",
        description: "تصفح مشاريع الإمارات القادمة وقيد الإنشاء.",
      },
      {
        label: "مجتمعات دبي",
        href: "/uae/dubai/communities",
        description: "استكشف المجتمعات الشهيرة ومواقع الاستثمار.",
      },
      {
        label: "مطورو الإمارات",
        href: "/uae/developers",
        description: "اكتشف أبرز المطورين وأحدث مشاريعهم.",
      },
      {
        label: "إدارة العقارات",
        href: "/uae/dubai/services/top-property-management-service-in-dubai",
        description: "احصل على دعم في تأجير وإدارة عقارات الإمارات.",
      },
      {
        label: "خدمات التمويل العقاري",
        href: "/mortgage",
        description: "قدّر الدفعات وقارن خيارات التمويل.",
      },
    ],
    faqs: [
      {
        id: "uae-faq-1",
        question: "هل يمكن للأجانب شراء عقار في الإمارات؟",
        answer:
          "نعم. يمكن للمشترين الأجانب شراء العقارات في مناطق التملك الحر المحددة في المدن الرئيسية بالإمارات، بما في ذلك دبي وأبوظبي.",
      },
      {
        id: "uae-faq-2",
        question: "ما أفضل مدينة في الإمارات للاستثمار العقاري؟",
        answer:
          "تعد دبي السوق الاستثماري الأكثر نشاطا، بينما تناسب أبوظبي والشارقة ورأس الخيمة المشترين الباحثين عن ميزانيات وأنماط حياة وفرص نمو طويلة الأجل مختلفة.",
      },
      {
        id: "uae-faq-3",
        question: "هل تدعم صفحة الدولة هذه الإيجارات والعقارات على الخارطة؟",
        answer:
          "نعم. يدعم القالب أقسام الشراء والإيجار وإعادة البيع والعقارات على الخارطة والمدينة والمجتمع ونوع العقار والمشاريع والروابط الداخلية من بنية بيانات الدولة نفسها.",
      },
    ],
    cta: {
      title: "هل تحتاج مساعدة لاختيار العقار المناسب في الإمارات؟",
      description:
        "تحدث مع مستشار من APIL لمقارنة المدن والمجتمعات والميزانيات والأهداف الاستثمارية قبل إعداد قائمة العقارات المختصرة.",
      primaryLabel: "اطلب استشارة",
      primaryHref: "/ar/uae/contact",
      secondaryLabel: "تصفح العقارات",
      secondaryHref: "/properties",
    },
    offPlan: {
      route: "/uae/offplan",
      hero: {
        title: "عقارات على الخارطة في الإمارات",
        description:
          "استكشف أفضل المشاريع على الخارطة مع خطط دفع مرنة وإمكانات استثمارية قوية.",
        image:
          "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
        imageAlt: "أفق الإمارات مع أبراج حديثة للمشاريع على الخارطة",
      },
      seo: {
        title: "عقارات على الخارطة في الإمارات | مشاريع جديدة وخطط دفع",
        description:
          "تصفح العقارات على الخارطة في الإمارات مع APIL Properties. استكشف المشاريع الجديدة وأفضل المطورين وخطط الدفع المرنة ومواعيد التسليم وفرص الاستثمار.",
        keywords:
          "عقارات على الخارطة الإمارات, مشاريع على الخارطة الإمارات, مشاريع جديدة الإمارات, مطورو الإمارات, عقارات بخطة دفع الإمارات",
      },
      breadcrumbs: [
        { label: "الرئيسية", href: "/" },
        { label: "الإمارات", href: "/uae" },
        { label: "عقارات على الخارطة في الإمارات", href: "/uae/offplan" },
      ],
      filters: [
        "كل المجتمعات",
        "كل المطورين",
        "نوع العقار",
        "التسليم",
        "نطاق السعر",
        "المزيد من الفلاتر",
      ],
      projectsHeading: "مشاريع على الخارطة",
      projectsFallbackCount: "1,250+",
      projectsEndpoint: "projects?per_page=4",
      developersHeading: "أفضل المطورين",
      developersEndpoint: "developers?per_page=5",
      seoBlocks: [
        {
          title: "استكشف العقارات على الخارطة في الإمارات",
          body: "تمنح العقارات على الخارطة في الإمارات المشترين فرصة الوصول إلى الإطلاقات الجديدة وخطط الدفع المرنة والأسعار المبكرة في أهم الوجهات السكنية. تساعد APIL Properties المستثمرين على مقارنة المشاريع حسب الموقع والمطور وموعد التسليم ونوع الوحدة والقيمة طويلة الأجل.",
        },
        {
          title: "لماذا تشتري عقارا على الخارطة في الإمارات؟",
          body: "يشمل سوق العقارات على الخارطة في الإمارات مساكن بعلامات فاخرة ومجتمعات على الواجهة البحرية ومناطق فلل عائلية ومشاريع شقق شاهقة من مطورين معروفين. تم تنظيم هذه الصفحة كمركز قابل لإعادة الاستخدام على مستوى الدولة حتى تتمكن الأسواق المستقبلية من اتباع التخطيط نفسه الجاهز للسيو.",
        },
      ],
      internalLinks: [
        {
          label: "مطورو الإمارات",
          href: "/uae/developers",
          description: "شاهد أبرز المطورين وأحدث إطلاقاتهم.",
        },
        {
          label: "كل مشاريع الإمارات",
          href: "/projects",
          description: "شاهد كل قوائم المشاريع على الخارطة المتاحة.",
        },
      ],
      faqs: [
        {
          id: "uae-offplan-faq-1",
          question: "ما هو العقار على الخارطة في الإمارات؟",
          answer:
            "العقار على الخارطة هو وحدة يتم شراؤها قبل اكتمال البناء، غالبا مباشرة من المطور مع خطة دفع على مراحل.",
        },
        {
          id: "uae-offplan-faq-2",
          question: "هل العقارات على الخارطة في الإمارات جيدة للاستثمار؟",
          answer:
            "يمكن أن تكون استثمارا قويا عند مراجعة المطور والموقع وخطة الدفع وموعد التسليم وطلب السوق بعناية.",
        },
        {
          id: "uae-offplan-faq-3",
          question: "هل يمكن لهذه الصفحة دعم صفحات على الخارطة لدول أخرى؟",
          answer:
            "نعم. يعتمد القالب على بيانات الدولة، لذلك يمكن للسعودية واليونان والدول المستقبلية الأخرى استخدام التخطيط نفسه مع محتواها ونقاط API الخاصة بها.",
        },
      ],
      cta: {
        title: "هل تحتاج مساعدة في اختيار مشاريع على الخارطة؟",
        description:
          "أخبر APIL بميزانيتك وموقعك المفضل وهدفك الاستثماري. سيساعدك مستشارونا على مقارنة المشاريع وخطط الدفع ومواعيد التسليم.",
        primaryLabel: "تحدث مع مستشار",
        primaryHref: "/ar/uae/contact",
        secondaryLabel: "عرض كل المشاريع",
        secondaryHref: "/projects",
      },
    },
    resale: {
      route: "/uae/resale",
      hero: {
        title: "عقارات إعادة البيع في الإمارات",
        description:
          "اعثر على عقارات جاهزة للسكن من آلاف القوائم في أنحاء الإمارات.",
        image:
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=80",
        imageAlt: "غرفة معيشة في شقة حديثة مع إطلالة على الأفق",
      },
      seo: {
        title: "عقارات إعادة البيع في الإمارات | منازل وشقق جاهزة",
        description:
          "تصفح عقارات إعادة البيع في الإمارات بما في ذلك الشقق والفلل والتاون هاوس والبنتهاوس الجاهزة في دبي وأبوظبي والشارقة ورأس الخيمة.",
        keywords:
          "عقارات إعادة البيع الإمارات, عقارات جاهزة الإمارات, شراء عقار جاهز الإمارات, شقق إعادة البيع الإمارات, فلل إعادة البيع الإمارات",
      },
      breadcrumbs: [
        { label: "الرئيسية", href: "/" },
        { label: "الإمارات", href: "/uae" },
        { label: "إعادة البيع في الإمارات", href: "/uae/resale" },
      ],
      filters: [
        "كل المجتمعات",
        "نوع العقار",
        "غرف النوم",
        "نطاق السعر",
        "المزيد من الفلاتر",
      ],
      propertiesHeading: "عقارات إعادة البيع",
      propertiesFallbackCount: "8,500+",
      topCommunitiesHeading: "أفضل المجتمعات لإعادة البيع",
      topCommunities: [
        {
          title: "دبي مارينا",
          listings: "1,800+ قائمة",
          href: "/uae/dubai/communities/dubai-marina",
        },
        {
          title: "وسط مدينة دبي",
          listings: "1,300+ قائمة",
          href: "/uae/dubai/communities/downtown-dubai",
        },
        {
          title: "نخلة جميرا",
          listings: "900+ قائمة",
          href: "/uae/dubai/communities/palm-jumeirah",
        },
        {
          title: "قرية جميرا الدائرية (JVC)",
          listings: "800+ قائمة",
          href: "/uae/dubai/communities/jvc",
        },
      ],
      seoBlocks: [
        {
          title: "استكشف عقارات إعادة البيع في الإمارات",
          body: "عقارات إعادة البيع في الإمارات هي منازل جاهزة أو شبه جاهزة يعرضها الملاك والمستثمرون في مجتمعات قائمة. يمكن للمشترين مقارنة الوحدات الفعلية والأسعار الحالية والإطلالات والمخططات والوصول إلى المجتمع قبل اتخاذ القرار.",
        },
        {
          title: "اعثر على منازل جاهزة في مجتمعات الإمارات",
          body: "تم بناء صفحة إعادة البيع هذه كقالب APIL قابل للتوسع لعدة دول. يمكن لكل سوق استخدام محتواه وتغذيات العقارات والمجتمعات والأسئلة الشائعة والروابط الداخلية الخاصة به مع الحفاظ على الواجهة النظيفة وبنية السيو نفسها.",
        },
      ],
      internalLinks: [
        {
          label: "كل عقارات الإمارات",
          href: "/uae/sale",
          description: "شاهد كل قوائم العقارات عبر APIL Properties.",
        },
        {
          label: "حاسبة التمويل العقاري",
          href: "/mortgage",
          description: "قدّر الدفعات الشهرية لمنازل إعادة البيع.",
        },
      ],
      faqs: [
        {
          id: "uae-resale-faq-1",
          question: "ما هو عقار إعادة البيع في الإمارات؟",
          answer:
            "عقار إعادة البيع هو عقار قائم يعرضه مالك أو مستثمر، وعادة يكون جاهزا أو شبه جاهز للسكن.",
        },
        {
          id: "uae-resale-faq-2",
          question: "هل يمكن للأجانب شراء عقار إعادة بيع في الإمارات؟",
          answer:
            "نعم. يمكن للمشترين الأجانب شراء عقارات إعادة البيع في مناطق التملك الحر المحددة في المدن الرئيسية بالإمارات.",
        },
        {
          id: "uae-resale-faq-3",
          question: "كيف تدعم صفحة إعادة البيع هذه الدول المستقبلية؟",
          answer:
            "يستخدم المسار بيانات الدولة ومكونات مشتركة وقوائم API فعلية، لذلك يمكن لصفحات إعادة البيع المستقبلية استخدام القالب نفسه بإضافة محتوى خاص بكل دولة.",
        },
      ],
      cta: {
        title: "هل تحتاج مساعدة في العثور على عقار جاهز؟",
        description:
          "شاركنا ميزانيتك والمجتمع المفضل ونوع الوحدة. سيساعدك مستشارو APIL في إعداد قائمة مختصرة بعقارات إعادة البيع المطابقة لمتطلباتك.",
        primaryLabel: "اطلب استشارة",
        primaryHref: "/ar/uae/contact",
        secondaryLabel: "عرض كل العقارات",
        secondaryHref: "/properties",
      },
    },
  },
};

export function getCountryPage(slug: string) {
  return countryPages[slug.toLowerCase()];
}

export function getCountryPageSlugs() {
  return Object.keys(countryPages);
}
