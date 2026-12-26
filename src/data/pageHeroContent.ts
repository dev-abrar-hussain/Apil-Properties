export interface PageHeroContent {
  title: string;
  description: string;
}

interface PageHeroTemplate {
  title: string;
  description: string;
}

interface PageHeroTemplateValues {
  locationName?: string;
}

// Sheet-owned hero copy for FAQ and video hub routes whose hero text is not API-backed.
const pageHeroContentByRoute: Record<string, PageHeroTemplate> = {
  "/uae/questions": {
    title: "Frequently Asked Questions - UAE Real Estate",
    description:
      "Explore comprehensive answers to common UAE real estate questions, curated by APIL Properties for buyers, sellers, and investors.",
  },
  "/uae/questions/buying": {
    title: "Buying Property in UAE - Your Questions Answered",
    description:
      "Find clear, expert answers to all your questions about purchasing property in the UAE with APIL Properties.",
  },
  "/uae/videos/comparison": {
    title: "Property Comparison Videos - UAE",
    description:
      "Watch detailed property comparison videos from APIL Properties, curated for UAE real estate buyers, sellers, and investors.",
  },
  "/uae/videos/ai-real-estate": {
    title: "AI & Real Estate - Video Insights",
    description:
      "Explore how AI is reshaping UAE real estate with curated video insights from APIL Properties for modern property seekers.",
  },
  "/uae/videos/lifestyle": {
    title: "Lifestyle & Living in the UAE - Videos",
    description:
      "Discover the UAE lifestyle through engaging videos from APIL Properties, showcasing communities, amenities, and everyday living.",
  },
  "/uae/videos/updates": {
    title: "Real Estate Updates - UAE Video Series",
    description:
      "Stay informed with the latest UAE real estate market updates and news videos from APIL Properties.",
  },
  "/uae/videos/insights": {
    title: "Real Estate Insights - UAE",
    description:
      "Watch expert real estate insight videos from APIL Properties, covering market trends, investment tips, and UAE property analysis.",
  },
  "/uae/videos/communities": {
    title: "Community Spotlights - UAE",
    description:
      "Explore UAE top communities through curated video tours from APIL Properties, designed for buyers and investors.",
  },
  "/uae/dubai/questions": {
    title: "Frequently Asked Questions - {locationName} Real Estate",
    description:
      "Get expert answers to your {locationName} real estate questions, curated by APIL Properties for a seamless property experience.",
  },
  "/uae/dubai/questions/developers": {
    title: "{locationName} Property Developers - Your Questions Answered",
    description:
      "Find detailed answers about {locationName} leading property developers, curated by APIL Properties for informed investment decisions.",
  },
  "/uae/dubai/questions/communities": {
    title: "{locationName} Communities - Your Questions Answered",
    description:
      "Discover everything you need to know about {locationName} communities with FAQ answers curated by APIL Properties.",
  },
  "/uae/dubai/questions/legal": {
    title: "{locationName} Real Estate Legal Questions Answered",
    description:
      "Get clear, expert answers to all your legal questions about {locationName} real estate, curated by APIL Properties.",
  },
  "/uae/dubai/questions/review": {
    title: "{locationName} Property Reviews - Your Questions Answered",
    description:
      "Learn how to evaluate {locationName} properties with review-related FAQs, curated by APIL Properties for smart buyers.",
  },
  "/uae/dubai/questions/offplan": {
    title: "{locationName} Off-Plan Properties - Your Questions Answered",
    description:
      "Get comprehensive answers to all your off-plan property questions in {locationName}, curated by APIL Properties.",
  },
  "/uae/dubai/videos/projects": {
    title: "Project Spotlight in {locationName}",
    description:
      "Watch project spotlight videos from APIL Properties, curated for {locationName} real estate buyers, sellers, and investors.",
  },
  "/uae/dubai/videos/comparison": {
    title: "Property Comparison - {locationName}",
    description:
      "Watch detailed property comparison videos in {locationName} from APIL Properties, designed to help you make smarter real estate decisions.",
  },
  "/uae/dubai/videos/ai-real-estate": {
    title: "AI & Real Estate - {locationName}",
    description:
      "Discover how artificial intelligence is transforming {locationName} real estate with curated video insights from APIL Properties.",
  },
  "/uae/dubai/videos/lifestyle": {
    title: "Lifestyle & Living in {locationName} - Videos",
    description:
      "Experience {locationName} lifestyle through engaging videos from APIL Properties, showcasing communities and everyday living.",
  },
  "/uae/dubai/videos/updates": {
    title: "Real Estate Updates - {locationName} Video Series",
    description:
      "Stay ahead with the latest {locationName} real estate market updates and news videos from APIL Properties.",
  },
  "/uae/dubai/videos/properties": {
    title: "Property Videos & Tours - {locationName}",
    description:
      "Explore {locationName} properties through immersive video tours and walkthroughs from APIL Properties.",
  },
  "/uae/dubai/videos/insights": {
    title: "Real Estate Insights - {locationName}",
    description:
      "Watch expert {locationName} real estate insight videos from APIL Properties, covering market trends and investment strategies.",
  },
  "/uae/dubai/videos/communities": {
    title: "Community Spotlights - {locationName}",
    description:
      "Explore {locationName} top communities through curated video tours from APIL Properties, designed for buyers and investors.",
  },
  "/uae/dubai/videos/cities": {
    title: "City & Area Guides - {locationName}",
    description:
      "Discover {locationName} diverse districts and areas through informative video guides from APIL Properties.",
  },
  "/uae/abu-dhabi/questions": {
    title: "Frequently Asked Questions - {locationName} Real Estate",
    description:
      "Get expert answers to your {locationName} real estate questions, curated by APIL Properties for a seamless property journey.",
  },
  "/uae/abu-dhabi/questions/buying": {
    title: "Buying Property in {locationName} - Your Questions Answered",
    description:
      "Find clear, expert answers to all your questions about purchasing property in {locationName} with APIL Properties.",
  },
  "/uae/abu-dhabi/videos/city-overview": {
    title: "City Overview - {locationName}",
    description:
      "Get a comprehensive visual overview of {locationName} with curated city videos from APIL Properties.",
  },
  "/uae/sharjah/questions": {
    title: "Frequently Asked Questions - {locationName} Real Estate",
    description:
      "Get expert answers to your {locationName} real estate questions, curated by APIL Properties for buyers and investors.",
  },
  "/uae/sharjah/questions/fees": {
    title: "{locationName} Property Fees - Your Questions Answered",
    description:
      "Get clear answers about all property-related fees in {locationName}, curated by APIL Properties for transparent transactions.",
  },
  "/uae/sharjah/questions/buying": {
    title: "Buying Property in {locationName} - Your Questions Answered",
    description:
      "Find clear, expert answers to all your questions about purchasing property in {locationName} with APIL Properties.",
  },
  "/uae/sharjah/questions/legal": {
    title: "{locationName} Real Estate Legal Questions Answered",
    description:
      "Get clear, expert answers to all your legal questions about {locationName} real estate, curated by APIL Properties.",
  },
  "/uae/sharjah/videos/properties": {
    title: "Property Videos & Tours - {locationName}",
    description:
      "Explore {locationName} properties through immersive video tours and walkthroughs from APIL Properties.",
  },
  "/uae/sharjah/videos/cities": {
    title: "City & Area Guides - {locationName}",
    description:
      "Discover {locationName} diverse districts and areas through informative video guides from APIL Properties.",
  },
  "/uae/ras-al-khaimah/questions": {
    title: "Frequently Asked Questions - {locationName} Real Estate",
    description:
      "Get expert answers to your {locationName} real estate questions, curated by APIL Properties for informed decisions.",
  },
  "/uae/ras-al-khaimah/questions/buying": {
    title: "Buying Property in {locationName} - Your Questions Answered",
    description:
      "Find clear, expert answers to all your questions about purchasing property in {locationName} with APIL Properties.",
  },
  "/uae/ras-al-khaimah/videos/cities": {
    title: "City & Area Guides - {locationName}",
    description:
      "Discover {locationName} districts and areas through informative video guides from APIL Properties.",
  },
  "/uae/umm-al-quwain/questions": {
    title: "Frequently Asked Questions - {locationName} Real Estate",
    description:
      "Get expert answers to your {locationName} real estate questions, curated by APIL Properties for smart investors.",
  },
  "/uae/umm-al-quwain/questions/buying": {
    title: "Buying Property in {locationName} - Your Questions Answered",
    description:
      "Find clear, expert answers to all your questions about purchasing property in {locationName} with APIL Properties.",
  },
  "/uae/umm-al-quwain/videos/cities": {
    title: "City & Area Guides - {locationName}",
    description:
      "Discover {locationName} districts and areas through informative video guides from APIL Properties.",
  },
};

function normalizeRoute(route: string) {
  const pathOnly = route.replace(/^https?:\/\/[^/]+/i, "").split(/[?#]/)[0] || "/";

  if (pathOnly === "/") return pathOnly;

  return pathOnly.replace(/\/+$/, "");
}

function formatTemplate(value: string, values: PageHeroTemplateValues) {
  return value.replace(/\{locationName\}/g, values.locationName || "");
}

export function getPageHeroContent(
  route: string,
  values: PageHeroTemplateValues = {},
): PageHeroContent | undefined {
  const template = pageHeroContentByRoute[normalizeRoute(route)];

  if (!template) return undefined;

  return {
    title: formatTemplate(template.title, values),
    description: formatTemplate(template.description, values),
  };
}

export function getCityQuestionsHubHeroContent(
  route: string,
  locationName: string,
): PageHeroContent {
  return (
    getPageHeroContent(route, { locationName }) || {
      title: `Frequently Asked Questions - ${locationName} Real Estate`,
      description: `Get expert answers to your ${locationName} real estate questions, curated by APIL Properties for a seamless property experience.`,
    }
  );
}
