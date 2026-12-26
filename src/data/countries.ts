import type { ChartSectionApiData } from "@/components/charts/types";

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

export interface OffPlanCountryData extends ChartSectionApiData {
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

export interface ResaleCountryData extends ChartSectionApiData {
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

export interface CountryPageData extends ChartSectionApiData {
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
  recommended_searches?: boolean;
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
    countryName: "United Arab Emirates",
    shortName: "UAE",
    route: "/uae",
    hero: {
      title: "Find Your Perfect Property in UAE",
      description: "Explore thousands of properties to buy, rent, or invest across UAE.",
      image:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
      imageAlt: "Dubai skyline at sunset representing UAE properties",
      tabs: ["Buy", "Resale", "Off Plan"],
    },
    seo: {
      title: "Properties in UAE | Buy, Rent & Off-Plan Real Estate",
      description:
        "Explore UAE properties across Dubai, Abu Dhabi, Sharjah and Ras Al Khaimah. Browse off-plan projects, resale homes, rentals, property types, communities and cities.",
      keywords:
        "properties in UAE, UAE real estate, buy property UAE, rent property UAE, off-plan properties UAE",
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "UAE", href: "/uae" },
    ],
    cities: [
      {
        title: "Dubai",
        href: "/uae/dubai",
        image: "/assets/images/Downtown.png",
        imageAlt: "Dubai skyline",
        meta: "120,000+ Properties",
        description: "From AED 600K",
      },
      {
        title: "Abu Dhabi",
        href: "/uae/abu-dhabi",
        image: "/assets/images/CommunityImage.png",
        imageAlt: "Abu Dhabi waterfront skyline",
        meta: "45,000+ Properties",
        description: "From AED 800K",
      },
      {
        title: "Sharjah",
        href: "/uae/sharjah",
        image: "/assets/images/community-project.png",
        imageAlt: "Sharjah city waterfront",
        meta: "18,000+ Properties",
        description: "From AED 300K",
      },
      {
        title: "Ras Al Khaimah",
        href: "/uae/ras-al-khaimah",
        image: "/assets/images/palmjumeirah.png",
        imageAlt: "Ras Al Khaimah waterfront communities",
        meta: "4,000+ Properties",
        description: "From AED 500K",
      },
    ],
    intents: [
      {
        title: "Properties for Sale in UAE",
        count: "Browse ready and investment properties",
        href: "/uae/sale",
        ctaLabel: "Explore Now",
        tone: "gold",
      },
      {
        title: "Off-Plan Properties",
        count: "Discover new launch opportunities",
        href: "/uae/offplan",
        ctaLabel: "Explore Now",
        tone: "green",
      },
      {
        title: "Resale Properties",
        count: "Compare ready resale properties",
        href: "/uae/resale",
        ctaLabel: "Explore Now",
        tone: "peach",
      },
    ],
    featuredProjects: [
      {
        title: "Palm Beach Towers",
        href: "/projects/palm-beach-towers",
        image: "/assets/images/Palm jumeirah.png",
        imageAlt: "Palm Beach Towers waterfront development",
        description: "From AED 2.0M",
      },
      {
        title: "The Valley",
        href: "/projects/the-valley",
        image: "/assets/images/grand-polo.webp",
        imageAlt: "The Valley master community",
        description: "From AED 1.6M",
      },
      {
        title: "Binghatti Cove",
        href: "/projects/binghatti-cove",
        image: "/assets/images/project4.png",
        imageAlt: "Binghatti Cove tower",
        description: "From AED 1.2M",
      },
      {
        title: "DAMAC Islands",
        href: "/projects/damac-islands",
        image: "/assets/images/Dubai Hills1.png",
        imageAlt: "DAMAC Islands waterfront community",
        description: "From AED 1.8M",
      },
    ],
    featuredProjectsEndpoint: "projects?per_page=4",
    communities: [
      {
        title: "Dubai Marina",
        href: "/uae/dubai/communities/dubai-marina",
        image: "/assets/images/Dubai Marina.png",
        imageAlt: "Dubai Marina community",
        meta: "Waterfront living",
        description: "Apartments, penthouses and marina homes",
      },
      {
        title: "Palm Jumeirah",
        href: "/uae/dubai/communities/palm-jumeirah",
        image: "/assets/images/palmjumeirah.png",
        imageAlt: "Palm Jumeirah community",
        meta: "Luxury island community",
        description: "Villas, branded residences and beach homes",
      },
      {
        title: "Business Bay",
        href: "/uae/dubai/communities/business-bay",
        image: "/assets/images/CommunityImage.png",
        imageAlt: "Business Bay skyline",
        meta: "Central Dubai district",
        description: "Investment apartments near Downtown Dubai",
      },
    ],
    seoBlocks: [
      {
        title: "Explore UAE Real Estate by City, Intent and Property Type",
        body:
          "The UAE property market includes established communities, new master developments, waterfront districts and investment-led off-plan launches. This page brings city, intent, property type and project discovery into one SEO-ready country hub.",
      },
      {
        title: "A Scalable Country Hub for Future Markets",
        body:
          "The same page structure can support Saudi Arabia, Greece, Georgia, Spain, the United Kingdom and other APIL markets by replacing the country data while preserving consistent UI, breadcrumbs, FAQ, internal links and CTA sections.",
      },
    ],
    internalLinks: [
      {
        label: "Off-Plan Properties in UAE",
        href: "/uae/offplan",
        description: "Browse upcoming and under-construction UAE projects.",
      },
      {
        label: "Dubai Communities",
        href: "/uae/dubai/communities",
        description: "Explore popular communities and investment locations.",
      },
      {
        label: "UAE Developers",
        href: "/uae/developers",
        description: "Discover leading developers and their latest projects.",
      },
      {
        label: "Property Management",
        href: "/uae/dubai/services/top-property-management-service-in-dubai",
        description: "Get support for leasing and managing UAE properties.",
      },
      {
        label: "Mortgage Services",
        href: "/mortgage",
        description: "Estimate payments and compare financing options.",
      },
    ],
    faqs: [
      {
        id: "uae-faq-1",
        question: "Can foreigners buy property in the UAE?",
        answer:
          "Yes. Foreign buyers can purchase property in designated freehold areas across major UAE cities, including Dubai and Abu Dhabi.",
      },
      {
        id: "uae-faq-2",
        question: "Which UAE city is best for property investment?",
        answer:
          "Dubai is the most active investment market, while Abu Dhabi, Sharjah and Ras Al Khaimah can suit buyers looking for different budgets, lifestyles and long-term growth profiles.",
      },
      {
        id: "uae-faq-3",
        question: "Does this country page support rentals and off-plan properties?",
        answer:
          "Yes. The template supports buy, rent, resale, off-plan, city, community, property type, project and internal linking sections from the same country data structure.",
      },
    ],
    cta: {
      title: "Need help choosing the right UAE property?",
      description:
        "Speak with an APIL advisor to compare cities, communities, budgets and investment goals before shortlisting properties.",
      primaryLabel: "Request Consultation",
      primaryHref: "/uae/contact",
      secondaryLabel: "Browse Properties",
      secondaryHref: "/properties",
    },
    offPlan: {
      route: "/uae/offplan",
      hero: {
        title: "Off-Plan Properties in UAE",
        description:
          "Explore the best off-plan projects with flexible payment plans and high investment potential.",
        image:
          "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
        imageAlt: "UAE skyline with modern towers for off-plan projects",
      },
      seo: {
        title: "Off-Plan Properties in UAE | New Projects & Payment Plans",
        description:
          "Browse off-plan properties in UAE with APIL Properties. Explore new projects, top developers, flexible payment plans, handover timelines and investment opportunities.",
        keywords:
          "off-plan properties UAE, off-plan projects UAE, new projects UAE, UAE developers, payment plan properties UAE",
      },
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "UAE", href: "/uae" },
        { label: "Off-Plan UAE", href: "/uae/offplan" },
      ],
      filters: [
        "All Communities",
        "All Developers",
        "Property Type",
        "Handover",
        "Price Range",
        "More Filters",
      ],
      projectsHeading: "Off-Plan Projects",
      projectsFallbackCount: "1,250+",
      projectsEndpoint: "projects?per_page=4",
      developersHeading: "Top Developers",
      developersEndpoint: "developers?per_page=5",
      seoBlocks: [
        {
          title: "Explore Off-Plan Properties in UAE",
          body:
            "Off-plan properties in the UAE give buyers access to new launches, flexible payment plans and early-stage pricing across major residential destinations. APIL Properties helps investors compare projects by location, developer, handover, unit type and long-term value.",
        },
        {
          title: "Why Buy Off-Plan Property in UAE?",
          body:
            "The UAE off-plan market includes branded residences, waterfront communities, family villa districts and high-rise apartment projects from established developers. This page is structured as a reusable country-level hub, so future markets can follow the same SEO-ready layout.",
        },
      ],
      internalLinks: [
        {
          label: "UAE Developers",
          href: "/uae/developers",
          description: "View leading developers and their latest launches.",
        },
        {
          label: "All UAE Projects",
          href: "/projects",
          description: "See all live off-plan project listings.",
        },
      ],
      faqs: [
        {
          id: "uae-offplan-faq-1",
          question: "What is an off-plan property in UAE?",
          answer:
            "An off-plan property is a unit purchased before construction is complete, usually directly from the developer with a staged payment plan.",
        },
        {
          id: "uae-offplan-faq-2",
          question: "Are off-plan properties in UAE good for investment?",
          answer:
            "They can be strong investments when the developer, location, payment plan, handover timeline and market demand are carefully reviewed.",
        },
        {
          id: "uae-offplan-faq-3",
          question: "Can this page support off-plan pages for other countries?",
          answer:
            "Yes. The template is driven by country data, so Saudi Arabia, Greece and other future countries can reuse the same layout with their own content and API endpoints.",
        },
      ],
      cta: {
        title: "Need help shortlisting off-plan projects?",
        description:
          "Tell APIL your budget, preferred location and investment goal. Our advisors will help compare projects, payment plans and handover timelines.",
        primaryLabel: "Talk to an Advisor",
        primaryHref: "/uae/contact",
        secondaryLabel: "View All Projects",
        secondaryHref: "/projects",
      },
    },
    resale: {
      route: "/uae/resale",
      hero: {
        title: "Resale Properties in UAE",
        description:
          "Find ready-to-move properties from thousands of listings across UAE.",
        image:
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=80",
        imageAlt: "Modern apartment living room with skyline view",
      },
      seo: {
        title: "Resale Properties in UAE | Ready Homes & Apartments",
        description:
          "Browse resale properties in UAE including ready apartments, villas, townhouses and penthouses across Dubai, Abu Dhabi, Sharjah and Ras Al Khaimah.",
        keywords:
          "resale properties UAE, ready properties UAE, buy ready property UAE, UAE resale apartments, UAE resale villas",
      },
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "UAE", href: "/uae" },
        { label: "Resale UAE", href: "/uae/resale" },
      ],
      filters: [
        "All Communities",
        "Property Type",
        "Bedrooms",
        "Price Range",
        "More Filters",
      ],
      propertiesHeading: "Resale Properties",
      propertiesFallbackCount: "8,500+",
      topCommunitiesHeading: "Top Communities for Resale",
      topCommunities: [
        {
          title: "Dubai Marina",
          listings: "1,800+ Listings",
          href: "/uae/dubai/communities/dubai-marina",
        },
        {
          title: "Downtown Dubai",
          listings: "1,300+ Listings",
          href: "/uae/dubai/communities/downtown-dubai",
        },
        {
          title: "Palm Jumeirah",
          listings: "900+ Listings",
          href: "/uae/dubai/communities/palm-jumeirah",
        },
        {
          title: "JVC",
          listings: "800+ Listings",
          href: "/uae/dubai/communities/jvc",
        },
      ],
      seoBlocks: [
        {
          title: "Explore Resale Properties in UAE",
          body:
            "Resale properties in the UAE are ready or near-ready homes listed by owners and investors across established communities. Buyers can compare actual units, current prices, views, layouts and community access before making a decision.",
        },
        {
          title: "Find Ready Homes Across UAE Communities",
          body:
            "This resale country page is built as a scalable APIL template for multiple countries. Each market can use its own content, property feeds, communities, FAQs and internal links while keeping the same clean UI and SEO structure.",
        },
      ],
      internalLinks: [
        {
          label: "All UAE Properties",
          href: "/uae/sale",
          description: "View all property listings across APIL Properties.",
        },
        {
          label: "Mortgage Calculator",
          href: "/mortgage",
          description: "Estimate monthly payments for resale homes.",
        },
      ],
      faqs: [
        {
          id: "uae-resale-faq-1",
          question: "What is a resale property in UAE?",
          answer:
            "A resale property is an existing property listed by an owner or investor, usually ready or near-ready for occupancy.",
        },
        {
          id: "uae-resale-faq-2",
          question: "Can foreigners buy resale property in UAE?",
          answer:
            "Yes. Foreign buyers can purchase resale property in designated freehold areas across major UAE cities.",
        },
        {
          id: "uae-resale-faq-3",
          question: "How does this resale page support future countries?",
          answer:
            "The route uses country data, shared components and real API listings, so future resale pages can reuse the same template by adding country-specific content.",
        },
      ],
      cta: {
        title: "Need help finding a ready property?",
        description:
          "Share your budget, preferred community and unit type. APIL advisors will help shortlist resale properties that match your requirements.",
        primaryLabel: "Request Consultation",
        primaryHref: "/uae/contact",
        secondaryLabel: "View All Properties",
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
