/**
 * Utility functions for professional Arabic number and price formatting.
 */

// Arabic currency symbols map
export const ARABIC_CURRENCY_SYMBOLS: Record<string, string> = {
  AED: "د.إ",
  USD: "$",
  EUR: "€",
  GBP: "£",
  SAR: "ر.س",
  QAR: "ر.ق",
  KWD: "د.ك",
  OMR: "ر.ع",
  BHD: "د.ب",
  PKR: "ر.ب",
  INR: "ر.ه",
};

/**
 * Converts Western digits (0-9) to Eastern Arabic numerals (٠-٩)
 */
export function toArabicDigits(val: string | number): string {
  const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(val).replace(/[0-9]/g, (w) => arabicDigits[+w]);
}

/**
 * Format a phone number into Eastern Arabic digits (٠-٩) while preserving symbols (+, -, spaces)
 */
export function formatArabicPhone(
  phone: string | number | null | undefined,
): string {
  if (!phone) return "";
  return toArabicDigits(String(phone).trim());
}

/**
 * Format a number into Arabic digits (e.g. 1250000 -> "١٬٢٥٠٬٠٠٠")
 */
export function formatArabicNumber(
  val: number | string | null | undefined,
  decimals: number = 0,
): string {
  if (val === null || val === undefined || val === "") return "";
  const num = typeof val === "string" ? parseFloat(val) : val;
  if (isNaN(num)) return String(val);

  try {
    return new Intl.NumberFormat("ar-AE-u-nu-arab", {
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
    }).format(num);
  } catch {
    const formatted = num.toLocaleString("en-US", {
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
    });
    return toArabicDigits(formatted);
  }
}

/**
 * Format a property price professionally in Arabic
 * Example: "١٬٢٥٠٬٠٠٠ د.إ"
 */
export function formatArabicPrice(
  price: number | string | null | undefined,
  currency: string = "AED",
  exchangeRate: number = 1,
  fallback: string = "اطلب السعر",
): string {
  if (price === null || price === undefined || price === "") return fallback;

  let numPrice: number;
  if (typeof price === "string") {
    const cleanStr = price.trim().toLowerCase();
    if (cleanStr.includes("طلب") || cleanStr.includes("request")) return fallback;
    const extracted = parseFloat(price.replace(/[^0-9.]/g, ""));
    if (isNaN(extracted) || extracted <= 0) return fallback;
    numPrice = extracted;
  } else {
    numPrice = price;
  }

  if (isNaN(numPrice) || numPrice < 0) return fallback;
  if (numPrice === 0) {
    const currencySymbol = ARABIC_CURRENCY_SYMBOLS[currency] || currency;
    return `٠ ${currencySymbol}`;
  }

  const converted = numPrice * (exchangeRate || 1);
  const formattedNum = formatArabicNumber(Math.round(converted));
  const currencySymbol = ARABIC_CURRENCY_SYMBOLS[currency] || currency;

  return `${formattedNum} ${currencySymbol}`;
}

/**
 * Format project starting prices in Arabic (e.g. "٤٫٥ مليون د.إ" or "٧٥٠٬٠٠٠ د.إ")
 */
export function formatArabicProjectPrice(
  price: number | string | null | undefined,
  currency: string = "AED",
  fallback: string = "عند الطلب",
): string {
  if (!price) return fallback;

  let num: number;
  if (typeof price === "string") {
    const clean = price.trim().toLowerCase();
    if (clean.includes("طلب") || clean.includes("request")) return fallback;
    const extracted = parseFloat(price.replace(/[^0-9.]/g, ""));
    if (isNaN(extracted)) return price;
    num = extracted;
  } else {
    num = price;
  }

  if (isNaN(num) || num <= 0) return fallback;

  const currencySymbol = ARABIC_CURRENCY_SYMBOLS[currency] || currency;

  if (num >= 1000000) {
    const millions = (num / 1000000).toFixed(1);
    const formattedMillions = formatArabicNumber(millions, 1);
    return `${formattedMillions} مليون ${currencySymbol}`;
  }

  return `${formatArabicNumber(num)} ${currencySymbol}`;
}

/**
 * Format a date string into Arabic format with Eastern Arabic digits
 */
export function formatArabicDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      return toArabicDigits(dateStr);
    }
    return new Intl.DateTimeFormat("ar-AE-u-nu-arab", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(d);
  } catch {
    return toArabicDigits(dateStr);
  }
}
