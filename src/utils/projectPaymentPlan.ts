export interface ProjectPaymentPlanItem {
  image?: string | null;
  percentage?: string | number | null;
  title?: string | null;
  subtitle?: string | null;
  image_alt?: string | null;
}

export interface ProjectPaymentPlanData {
  tagline?: string | null;
  title?: string | null;
  starting_from?: string | number | null;
  payment_ratio?: string | null;
  description?: string | null;
  items?: ProjectPaymentPlanItem[] | null;
  additional_lines?: string[] | null;
}

export interface ProjectMilestone {
  milestone?: string | null;
  percentage?: string | number | null;
  fixed_amount?: string | number | null;
}

export interface CalculatedProjectMilestone {
  key: string;
  label: string;
  percentage: number;
  fixedAmount: number;
  amount: number;
  isFee: boolean;
  isHandover: boolean;
}

export interface ProjectPaymentCalculation {
  rows: CalculatedProjectMilestone[];
  hasHandover: boolean;
  beforeHandover: number;
  dueAtHandover: number;
  feesTotal: number;
  totalCost: number;
}

function hasValue(value: unknown): boolean {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

export function hasPaymentPlanItemData(
  item: ProjectPaymentPlanItem | null | undefined,
): boolean {
  if (!item) return false;

  return Boolean(
    hasValue(item.percentage) ||
    hasValue(item.title) ||
    hasValue(item.subtitle),
  );
}

export function hasProjectMilestoneData(
  milestone: ProjectMilestone | null | undefined,
): boolean {
  if (!milestone || !hasValue(milestone.milestone)) return false;

  return hasValue(milestone.percentage) || hasValue(milestone.fixed_amount);
}

const normalizeArabicDigits = (value: string) =>
  value
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));

export function parsePaymentNumber(
  value: string | number | null | undefined,
): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (!value) return 0;

  const match = normalizeArabicDigits(String(value).replace(/,/g, "")).match(
    /-?\d+(?:\.\d+)?/,
  );

  return match ? Number(match[0]) || 0 : 0;
}

export function isHandoverMilestone(value?: string | null): boolean {
  const normalized = String(value || "")
    .trim()
    .toLowerCase();
  const normalizedDigits = normalizeArabicDigits(normalized);

  const constructionProgressMatch =
    normalizedDigits.match(
      /\b(\d+(?:\.\d+)?)%\s+construction\s+completion\b/i,
    ) ||
    normalizedDigits.match(
      /\bcompletion\s+of\s+(\d+(?:\.\d+)?)%\s+construction\b/i,
    ) ||
    normalizedDigits.match(
      /(?:اكتمال|إكمال)\s+(?:أعمال\s+)?(?:البناء|الإنشاء)\s+بنسبة\s+(\d+(?:\.\d+)?)\s*[%٪]/u,
    ) ||
    normalizedDigits.match(
      /(\d+(?:\.\d+)?)\s*[%٪]\s*(?:اكتمال|إكمال)\s+(?:أعمال\s+)?(?:البناء|الإنشاء)/u,
    );

  if (constructionProgressMatch) {
    return Number(constructionProgressMatch[1]) >= 100;
  }

  if (/^upon completion\b/i.test(normalized)) return true;
  if (
    /^عند\s+(?:الإكمال|الاكمال|الإكتمال|الاكتمال|الانتهاء)(?:\s|[-–—]|$)/u.test(
      normalized,
    )
  ) {
    return true;
  }

  return /\bhandover\b|\bhand over\b|^on completion\b|^at completion\b|عند التسليم|وقت التسليم|موعد التسليم|عند اكتمال المشروع|عند إتمام المشروع/i.test(
    normalized,
  );
}

export function isFeeMilestone(milestone: ProjectMilestone): boolean {
  if (parsePaymentNumber(milestone.fixed_amount) > 0) {
    return true;
  }

  return /fee|registration|رسوم|تسجيل/i.test(milestone.milestone || "");
}

export function calculateProjectPaymentSchedule(
  milestones: ProjectMilestone[] | null | undefined,
  propertyPrice: number,
): ProjectPaymentCalculation {
  const price =
    Number.isFinite(propertyPrice) && propertyPrice > 0 ? propertyPrice : 0;
  const sourceMilestones = Array.isArray(milestones)
    ? milestones.filter(hasProjectMilestoneData)
    : [];
  const rows = sourceMilestones.map((milestone, index) => {
    const percentage = parsePaymentNumber(milestone.percentage);
    const fixedAmount = parsePaymentNumber(milestone.fixed_amount);

    return {
      key: `${milestone.milestone || "milestone"}-${index}`,
      label: String(milestone.milestone || "").trim(),
      percentage,
      fixedAmount,
      amount: price * (percentage / 100) + fixedAmount,
      isFee: isFeeMilestone(milestone),
      isHandover: isHandoverMilestone(milestone.milestone),
    };
  });
  const hasHandover = rows.some((row) => row.isHandover);
  const beforeHandover = rows
    .filter((row) => !row.isHandover)
    .reduce((total, row) => total + row.amount, 0);
  const dueAtHandover = rows
    .filter((row) => row.isHandover)
    .reduce((total, row) => total + row.amount, 0);
  const feesTotal = rows
    .filter((row) => row.isFee)
    .reduce((total, row) => total + row.amount, 0);

  return {
    rows,
    hasHandover,
    beforeHandover,
    dueAtHandover,
    feesTotal,
    totalCost: price + feesTotal,
  };
}
