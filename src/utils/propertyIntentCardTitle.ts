type PropertyIntentCardLocale = "en" | "ar";

export function formatPropertyIntentCardTitle(
  fallbackTitle: string,
  href: string,
  locationName: string,
  locale: PropertyIntentCardLocale = "en",
) {
  const cleanLocationName = locationName.trim();
  if (!cleanLocationName) return fallbackTitle;

  const path = href.split(/[?#]/, 1)[0].replace(/\/+$/, "");
  const intent = path.split("/").pop();

  if (locale === "ar") {
    if (intent === "sale") return `عقارات للبيع في ${cleanLocationName}`;
    if (intent === "offplan") {
      return `عقارات على الخارطة في ${cleanLocationName}`;
    }
    if (intent === "resale") {
      return `عقارات إعادة البيع في ${cleanLocationName}`;
    }

    return fallbackTitle;
  }

  if (intent === "sale") return `Properties for Sale in ${cleanLocationName}`;
  if (intent === "offplan") {
    return `Off-Plan Properties in ${cleanLocationName}`;
  }
  if (intent === "resale") {
    return `Resale Properties in ${cleanLocationName}`;
  }

  return fallbackTitle;
}
