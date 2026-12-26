import {
  fetchApiCategories,
  type ApiCategoryItem,
} from "@/utils/categorySlugResolver";
import type { ApiLocale } from "@/utils/fetch";

interface CategorySearchConfig {
  categoryId: number;
  parentRoute: string;
  location: { en: string; ar: string };
}

interface StaticSearchConfig {
  href: string;
  label: { en: string; ar: string };
}

type SearchConfig = CategorySearchConfig | StaticSearchConfig;

const searchConfig: SearchConfig[] = [
  { categoryId: 5, parentRoute: "/uae/abu-dhabi/sale", location: { en: "Abu Dhabi", ar: "أبوظبي" } },
  { categoryId: 2, parentRoute: "/uae/dubai/communities/dubai-island/sale", location: { en: "Dubai Islands", ar: "جزر دبي" } },
  { categoryId: 8, parentRoute: "/uae/dubai/sale", location: { en: "Dubai", ar: "دبي" } },
  { categoryId: 4, parentRoute: "/uae/dubai/sale", location: { en: "Dubai", ar: "دبي" } },
  { categoryId: 5, parentRoute: "/uae/dubai/sale", location: { en: "Dubai", ar: "دبي" } },
  { categoryId: 1, parentRoute: "/uae/dubai/communities/jumeirah-islands-dubai/sale", location: { en: "Jumeirah Islands", ar: "جزر جميرا" } },
  { categoryId: 11, parentRoute: "/uae/dubai/communities/business-bay/sale", location: { en: "Business Bay", ar: "الخليج التجاري" } },
  { categoryId: 2, parentRoute: "/uae/dubai/communities/business-bay/sale", location: { en: "Business Bay", ar: "الخليج التجاري" } },
  { href: "/explore-communities/district/al-hebiah-third", label: { en: "Hotel Apartments for Sale in Al Hebiah Third", ar: "شقق فندقية للبيع في الحبية الثالثة" } },
  { href: "/explore-communities/district/al-khairan-first", label: { en: "Properties for Sale in Al Khairan First", ar: "عقارات للبيع في الخيران الأولى" } },
  { categoryId: 5, parentRoute: "/uae/dubai/sale", location: { en: "Dubai", ar: "دبي" } },
  { categoryId: 8, parentRoute: "/uae/dubai/sale", location: { en: "Dubai", ar: "دبي" } },
  { categoryId: 3, parentRoute: "/uae/dubai/communities/downtown-dubai/sale", location: { en: "Downtown Dubai", ar: "وسط مدينة دبي" } },
  { categoryId: 1, parentRoute: "/uae/dubai/communities/palm-jumeirah/sale", location: { en: "Palm Jumeirah Dubai", ar: "نخلة جميرا دبي" } },
  { categoryId: 5, parentRoute: "/uae/dubai/communities/palm-jumeirah/sale", location: { en: "Palm Jumeirah Dubai", ar: "نخلة جميرا دبي" } },
];

function isCategorySearch(item: SearchConfig): item is CategorySearchConfig {
  return "categoryId" in item;
}

function findCategory(categories: ApiCategoryItem[], id: number) {
  return categories.find((category) => Number(category.id) === id);
}

export async function getPopularPropertySearches(locale: ApiLocale = "en") {
  const categories = await fetchApiCategories(locale);
  const prefix = locale === "ar" ? "/ar" : "";

  return searchConfig.flatMap((item) => {
    if (!isCategorySearch(item)) {
      return [{ href: `${prefix}${item.href}`, label: item.label[locale] }];
    }

    const category = findCategory(categories, item.categoryId);
    const name = category?.name?.trim();
    const slug = category?.slug?.trim();
    if (!name || !slug) return [];

    return [{
      href: `${prefix}${item.parentRoute}/${slug}`,
      label: locale === "ar"
        ? `${name} للبيع في ${item.location.ar}`
        : `${name} for Sale in ${item.location.en}`,
    }];
  });
}
