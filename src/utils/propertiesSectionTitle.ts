export type PropertiesSectionTitleLocale = "en" | "ar";

function formatEnglishTitle(title: string) {
  const offPlanSaleMatch = title.match(
    /^(?:(Featured)\s+)?Off[- ]Plan\s+(.+?)\s+for\s+sale\s+(in|on)\s+(.+)$/i,
  );
  if (offPlanSaleMatch) {
    const prefix = offPlanSaleMatch[1] ? `${offPlanSaleMatch[1]} ` : "";
    return `${prefix}${offPlanSaleMatch[2]} ${offPlanSaleMatch[3]} ${offPlanSaleMatch[4]} Off-Plan`;
  }

  const resaleSaleMatch = title.match(
    /^(?:(Featured)\s+)?Resale\s+(.+?)\s+for\s+sale\s+(in|on)\s+(.+)$/i,
  );
  if (resaleSaleMatch) {
    const prefix = resaleSaleMatch[1] ? `${resaleSaleMatch[1]} ` : "";
    return `${prefix}${resaleSaleMatch[2]} ${resaleSaleMatch[3]} ${resaleSaleMatch[4]} for Resale`;
  }

  const saleMatch = title.match(
    /^(.+?)\s+for\s+sale\s+(in|on)\s+(.+)$/i,
  );
  if (saleMatch) {
    return `${saleMatch[1]} ${saleMatch[2]} ${saleMatch[3]} for Sale`;
  }

  const resaleMatch = title.match(
    /^(?:(Featured)\s+)?Resale\s+(.+?)\s+(in|on)\s+(.+)$/i,
  );
  if (resaleMatch) {
    const prefix = resaleMatch[1] ? `${resaleMatch[1]} ` : "";
    return `${prefix}${resaleMatch[2]} ${resaleMatch[3]} ${resaleMatch[4]} for Resale`;
  }

  const forResaleMatch = title.match(
    /^(.+?)\s+for\s+resale\s+(in|on)\s+(.+)$/i,
  );
  if (forResaleMatch) {
    return `${forResaleMatch[1]} ${forResaleMatch[2]} ${forResaleMatch[3]} for Resale`;
  }

  const offPlanMatch = title.match(
    /^(?:(Featured)\s+)?Off[- ]Plan\s+(.+?)\s+(in|on)\s+(.+)$/i,
  );
  if (offPlanMatch) {
    const prefix = offPlanMatch[1] ? `${offPlanMatch[1]} ` : "";
    return `${prefix}${offPlanMatch[2]} ${offPlanMatch[3]} ${offPlanMatch[4]} Off-Plan`;
  }

  return title;
}

function formatArabicTitle(title: string) {
  const saleMatch = title.match(/^(.+?)\s+للبيع\s+(في|على)\s+(.+)$/u);
  if (saleMatch) {
    return `${saleMatch[1]} ${saleMatch[2]} ${saleMatch[3]} للبيع`;
  }

  const resaleMatch = title.match(
    /^(.+?)\s+(?:لإعادة البيع|إعادة البيع)\s+(في|على)\s+(.+)$/u,
  );
  if (resaleMatch) {
    return `${resaleMatch[1]} ${resaleMatch[2]} ${resaleMatch[3]} لإعادة البيع`;
  }

  const offPlanMatch = title.match(
    /^(.+?)\s+(?:على الخارطة|خارج المخطط)\s+(في|على)\s+(.+)$/u,
  );
  if (offPlanMatch) {
    return `${offPlanMatch[1]} ${offPlanMatch[2]} ${offPlanMatch[3]} على الخارطة`;
  }

  return title;
}

export function formatPropertiesSectionTitle(
  title: string,
  locale: PropertiesSectionTitleLocale,
) {
  const cleanTitle = title.trim();
  if (!cleanTitle) return title;

  return locale === "ar"
    ? formatArabicTitle(cleanTitle)
    : formatEnglishTitle(cleanTitle);
}
