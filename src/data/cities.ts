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
  sale:
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80",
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
    countryName: "United Arab Emirates",
    countryShortName: "UAE",
    name,
    route,
    hero: {
      title: `Real Estate in ${name}`,
      tagline: "Discover. Invest. Live.",
      image: heroImage,
      imageAlt: heroImageAlt,
    },
    seo: {
      title: `Real Estate in ${name} | Properties, Communities & Projects`,
      description: `Explore real estate in ${name} with APIL Properties. Browse off-plan projects, resale homes, property types, top communities and investment opportunities.`,
      keywords: `real estate in ${name}, properties in ${name}, ${name} off-plan projects, ${name} communities, ${name} properties for sale`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "UAE", href: "/uae" },
      { label: name, href: route },
    ],
    intents: [
      {
        title: `Properties for Sale in ${name}`,
        href: `${route}/sale`,
        image: cityIntentImages.sale,
        imageAlt: `Properties for sale in ${name}`,
        ctaLabel: "Explore Now",
      },
      {
        title: `Off-Plan in ${name}`,
        href: `${route}/offplan`,
        image: cityIntentImages.offPlan,
        imageAlt: `${name} skyline and off-plan developments`,
        ctaLabel: "Explore Now",
      },
      {
        title: `Resale in ${name}`,
        href: `${route}/resale`,
        image: cityIntentImages.resale,
        imageAlt: `Ready homes in ${name}`,
        ctaLabel: "Explore Now",
      },
    ],
    communities: cityCommunities,
    projectsHeading: "Featured Off-Plan Projects",
    projectsEndpoint: "projects?filter[city_id]={cityId}&per_page=4",
    seoBlocks: [
      {
        title: `Explore Real Estate in ${name}`,
        body: `${name} offers a mix of established communities, off-plan launches and resale homes for buyers, investors and residents. This page brings the main discovery paths into one SEO-ready city hub.`,
      },
      {
        title: `A Dynamic City Hub for ${name}`,
        body: `The city template is powered by reusable data, shared APIL UI sections, structured breadcrumbs, FAQs, internal links and project feeds. The same architecture can support Abu Dhabi, Sharjah, Ras Al Khaimah, Ajman, Fujairah and Umm Al Quwain without duplicating layout code.`,
      },
    ],
    internalLinks: [
      {
        label: `Properties for Sale in ${name}`,
        href: `${route}/sale`,
        description: `Browse apartments, villas and townhouses for sale in ${name}.`,
      },
      {
        label: `Off-Plan Properties in ${name}`,
        href: `${route}/offplan`,
        description: `Explore new launches and payment-plan projects in ${name}.`,
      },
      {
        label: `Resale Properties in ${name}`,
        href: `${route}/resale`,
        description: `Find ready and near-ready properties across ${name}.`,
      },
      {
        label: `${name} Communities`,
        href: `${route}/communities`,
        description: `Explore popular communities and lifestyle areas in ${name}.`,
      },
      {
        label: `${name} Developers`,
        href: `${route}/developers`,
        description: `View developers and projects active across ${name}.`,
      },
    ],
    faqs: [
      {
        id: `${slug}-faq-1`,
        question: `Is ${name} good for real estate investment?`,
        answer: `${name} can suit different investment goals depending on budget, community, property type, handover timeline and buyer demand.`,
      },
      {
        id: `${slug}-faq-2`,
        question: `Can foreigners buy property in ${name}?`,
        answer:
          "Foreign buyers can purchase property in designated freehold areas in the UAE, subject to the rules that apply to the selected location and project.",
      },
      {
        id: `${slug}-faq-3`,
        question: "Can this city template support other UAE cities?",
        answer:
          "Yes. The page is driven by city data and shared components, so each city slug can reuse the same UI with different hero content, communities, projects and SEO sections.",
      },
    ],
    cta: {
      title: `Need help choosing a property in ${name}?`,
      description: `Tell APIL your budget, preferred lifestyle and investment goal. Our advisors will help shortlist suitable communities and projects in ${name}.`,
      primaryLabel: "Talk to an Advisor",
      primaryHref: "/uae/contact",
      secondaryLabel: "View Properties",
      secondaryHref: "/properties",
    },
  };
}

export const cityPages: Record<string, Record<string, CityPageData>> = {
  uae: {
    dubai: createUaeCity({
      slug: "dubai",
      name: "Dubai",
      heroImage:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "Dubai skyline at dusk",
      communities: [
        {
          title: "Dubai Marina",
          href: "/uae/dubai/communities/dubai-marina",
          image: "/assets/images/Dubai Marina.png",
          imageAlt: "Dubai Marina skyline",
          meta: "14,000+ Properties",
          description: "From AED 1.8M",
        },
        {
          title: "Palm Jumeirah",
          href: "/uae/dubai/communities/palm-jumeirah",
          image: "/assets/images/palmjumeirah.png",
          imageAlt: "Palm Jumeirah aerial view",
          meta: "8,900+ Properties",
          description: "From AED 2.5M",
        },
        {
          title: "Business Bay",
          href: "/uae/dubai/communities/business-bay",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "Business Bay skyline",
          meta: "7,500+ Properties",
          description: "From AED 1.1M",
        },
        {
          title: "JVC",
          href: "/uae/dubai/communities/jvc",
          image: "/assets/images/Downtown.png",
          imageAlt: "JVC residential community",
          meta: "6,300+ Properties",
          description: "From AED 600K",
        },
      ],
    }),
    "abu-dhabi": createUaeCity({
      slug: "abu-dhabi",
      name: "Abu Dhabi",
      heroImage:
        "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "Abu Dhabi skyline and waterfront",
      communities: [
        {
          title: "Saadiyat Island",
          href: "/uae/abu-dhabi/communities/saadiyat-island",
          image: "/assets/images/community-project.png",
          imageAlt: "Saadiyat Island waterfront",
          meta: "5,000+ Properties",
          description: "From AED 1.9M",
        },
        {
          title: "Yas Island",
          href: "/uae/abu-dhabi/communities/yas-island",
          image: "/assets/images/Dubai Hills1.png",
          imageAlt: "Yas Island community",
          meta: "4,500+ Properties",
          description: "From AED 1.2M",
        },
        {
          title: "Al Reem Island",
          href: "/uae/abu-dhabi/communities/al-reem-island",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "Al Reem Island skyline",
          meta: "6,000+ Properties",
          description: "From AED 850K",
        },
        {
          title: "Al Raha Beach",
          href: "/uae/abu-dhabi/communities/al-raha-beach",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "Al Raha Beach waterfront",
          meta: "3,200+ Properties",
          description: "From AED 1.1M",
        },
      ],
    }),
    sharjah: createUaeCity({
      slug: "sharjah",
      name: "Sharjah",
      heroImage:
        "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "Sharjah city skyline",
      communities: [
        {
          title: "Aljada",
          href: "/uae/sharjah/communities/aljada",
          image: "/assets/images/community-project.png",
          imageAlt: "Aljada community",
          meta: "4,000+ Properties",
          description: "From AED 500K",
        },
        {
          title: "Maryam Island",
          href: "/uae/sharjah/communities/maryam-island",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "Maryam Island waterfront",
          meta: "2,000+ Properties",
          description: "From AED 650K",
        },
        {
          title: "Tilal City",
          href: "/uae/sharjah/communities/tilal-city",
          image: "/assets/images/Dubai Hills1.png",
          imageAlt: "Tilal City community",
          meta: "1,800+ Properties",
          description: "From AED 750K",
        },
        {
          title: "Muwaileh",
          href: "/uae/sharjah/communities/muwaileh",
          image: "/assets/images/Downtown.png",
          imageAlt: "Muwaileh residential area",
          meta: "2,500+ Properties",
          description: "From AED 400K",
        },
      ],
    }),
    "ras-al-khaimah": createUaeCity({
      slug: "ras-al-khaimah",
      name: "Ras Al Khaimah",
      heroImage:
        "https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "Ras Al Khaimah waterfront and mountains",
      communities: [
        {
          title: "Al Marjan Island",
          href: "/uae/ras-al-khaimah/communities/al-marjan-island",
          image: "/assets/images/palmjumeirah.png",
          imageAlt: "Al Marjan Island waterfront",
          meta: "1,600+ Properties",
          description: "From AED 850K",
        },
        {
          title: "Mina Al Arab",
          href: "/uae/ras-al-khaimah/communities/mina-al-arab",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "Mina Al Arab community",
          meta: "1,200+ Properties",
          description: "From AED 700K",
        },
        {
          title: "Al Hamra Village",
          href: "/uae/ras-al-khaimah/communities/al-hamra-village",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "Al Hamra Village",
          meta: "900+ Properties",
          description: "From AED 650K",
        },
        {
          title: "RAK Central",
          href: "/uae/ras-al-khaimah/communities/rak-central",
          image: "/assets/images/community-project.png",
          imageAlt: "RAK Central",
          meta: "600+ Properties",
          description: "From AED 550K",
        },
      ],
    }),
    ajman: createUaeCity({
      slug: "ajman",
      name: "Ajman",
      heroImage:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "Ajman residential waterfront",
      communities: [
        {
          title: "Ajman Downtown",
          href: "/uae/ajman/communities/ajman-downtown",
          image: "/assets/images/Downtown.png",
          imageAlt: "Ajman Downtown",
          meta: "2,000+ Properties",
          description: "From AED 350K",
        },
        {
          title: "Al Nuaimiya",
          href: "/uae/ajman/communities/al-nuaimiya",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "Al Nuaimiya",
          meta: "1,400+ Properties",
          description: "From AED 300K",
        },
        {
          title: "Al Rashidiya",
          href: "/uae/ajman/communities/al-rashidiya",
          image: "/assets/images/community-project.png",
          imageAlt: "Al Rashidiya",
          meta: "1,100+ Properties",
          description: "From AED 320K",
        },
        {
          title: "Emirates City",
          href: "/uae/ajman/communities/emirates-city",
          image: "/assets/images/Dubai Hills1.png",
          imageAlt: "Emirates City",
          meta: "900+ Properties",
          description: "From AED 280K",
        },
      ],
    }),
    fujairah: createUaeCity({
      slug: "fujairah",
      name: "Fujairah",
      heroImage:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "Fujairah coast and mountains",
      communities: [
        {
          title: "Fujairah Beach",
          href: "/uae/fujairah/communities/fujairah-beach",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "Fujairah Beach",
          meta: "700+ Properties",
          description: "From AED 650K",
        },
        {
          title: "Al Faseel",
          href: "/uae/fujairah/communities/al-faseel",
          image: "/assets/images/community-project.png",
          imageAlt: "Al Faseel",
          meta: "500+ Properties",
          description: "From AED 500K",
        },
        {
          title: "Town Centre",
          href: "/uae/fujairah/communities/fujairah-town-centre",
          image: "/assets/images/Downtown.png",
          imageAlt: "Fujairah Town Centre",
          meta: "450+ Properties",
          description: "From AED 420K",
        },
        {
          title: "Dibba",
          href: "/uae/fujairah/communities/dibba",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "Dibba Fujairah",
          meta: "350+ Properties",
          description: "From AED 480K",
        },
      ],
    }),
    "umm-al-quwain": createUaeCity({
      slug: "umm-al-quwain",
      name: "Umm Al Quwain",
      heroImage:
        "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1800&q=80",
      heroImageAlt: "Umm Al Quwain waterfront landscape",
      communities: [
        {
          title: "Al Salamah",
          href: "/uae/umm-al-quwain/communities/al-salamah",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "Al Salamah",
          meta: "300+ Properties",
          description: "From AED 450K",
        },
        {
          title: "Al Ramlah",
          href: "/uae/umm-al-quwain/communities/al-ramlah",
          image: "/assets/images/community-project.png",
          imageAlt: "Al Ramlah",
          meta: "250+ Properties",
          description: "From AED 420K",
        },
        {
          title: "Emirates Modern",
          href: "/uae/umm-al-quwain/communities/emirates-modern",
          image: "/assets/images/Downtown.png",
          imageAlt: "Emirates Modern",
          meta: "200+ Properties",
          description: "From AED 390K",
        },
        {
          title: "UAQ Marina",
          href: "/uae/umm-al-quwain/communities/uaq-marina",
          image: "/assets/images/Palm jumeirah.png",
          imageAlt: "Umm Al Quwain Marina",
          meta: "180+ Properties",
          description: "From AED 520K",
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
