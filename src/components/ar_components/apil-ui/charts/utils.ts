import type {
  ChartApiResponse,
  ChartData,
  ChartRow,
  NormalizedChartData,
  NormalizedSeries,
} from "./types";
import {
  buildChartDatasetSchema as buildCanonicalChartDatasetSchema,
} from "@/components/charts/utils";
import { toArabicDigits } from "@/utils/arabicFormat";

const DEFAULT_COLORS = [
  "#2563eb",
  "#f59e0b",
  "#16a34a",
  "#dc2626",
  "#7c3aed",
  "#0891b2",
  "#db2777",
  "#4b5563",
];
const RESERVED_ROW_FIELDS = new Set([
  "name",
  "label",
  "color",
  "x",
  "y",
  "series_id",
  "seriesId",
]);

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function humanizeChartName(value?: string | null) {
  if (!value) return "مخطط";

  return value
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function resolveChartData(
  chart?: ChartApiResponse | null,
  data?: ChartData | null,
): ChartData {
  return data ?? chart?.data ?? { rows: [], series: [] };
}

export function resolveChartTitle(
  chart?: ChartApiResponse | null,
  title?: string,
) {
  return title || humanizeChartName(chart?.chart_master_name || chart?.slug);
}

export function resolveChartId(
  chart?: ChartApiResponse | null,
  title?: string,
  id?: string,
) {
  if (id) return id;
  if (chart?.slug) return `chart-${slugify(chart.slug)}`;
  if (chart?.id) return `chart-${chart.id}`;

  return `chart-${slugify(title || "data-visualization")}`;
}

export function parseChartNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  const isParenthesizedNegative = /^\(.*\)$/.test(trimmed);
  const normalized = trimmed
    .replace(/^\((.*)\)$/, "$1")
    .replace(/^(?:AED|USD|EUR|GBP|SAR)\s*/i, "")
    .replace(/[\u20ac\u00a3$]/g, "")
    .replace(/%$/, "")
    .replace(/,/g, "")
    .trim();
  if (!normalized) return null;

  const parsed = Number(normalized) * (isParenthesizedNegative ? -1 : 1);
  return Number.isFinite(parsed) ? parsed : null;
}

function inferSeries(rows: ChartRow[] = []) {
  const ids = new Set<string>();

  rows.forEach((row) => {
    Object.keys(row).forEach((key) => {
      if (!RESERVED_ROW_FIELDS.has(key)) ids.add(key);
    });
  });

  return Array.from(ids).map((id, index) => ({
    id,
    name: `سلسلة ${index + 1}`,
    color: DEFAULT_COLORS[index % DEFAULT_COLORS.length],
  }));
}

export function normalizeChartData(
  input?: ChartData | null,
): NormalizedChartData {
  const sourceRows = Array.isArray(input?.rows) ? input.rows : [];
  const sourceSeries =
    Array.isArray(input?.series) && input.series.length > 0
      ? input.series
      : inferSeries(sourceRows);

  const series: NormalizedSeries[] = sourceSeries
    .filter((item) => item?.id)
    .map((item, index) => ({
      id: item.id,
      name: toArabicDigits(item.name?.trim() || `سلسلة ${index + 1}`),
      color:
        item.color?.trim() || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
    }));

  const rows = sourceRows.map((row) => {
    const values = series.reduce<Record<string, number | null>>((acc, item) => {
      acc[item.id] = parseChartNumber(row[item.id]);
      return acc;
    }, {});

    return {
      name: toArabicDigits(row.name || ""),
      values,
    };
  });

  const values = rows.flatMap((row) =>
    series
      .map((item) => row.values[item.id])
      .filter((value): value is number => value !== null),
  );

  return { rows, series, values };
}

function niceStep(raw: number) {
  const safeRaw = raw > 0 ? raw : 1;
  const power = Math.pow(10, Math.floor(Math.log10(safeRaw)));
  const normalized = safeRaw / power;
  const multiplier =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return multiplier * power;
}

export function getNiceScale(values: number[], tickCount = 4) {
  if (values.length === 0) {
    return { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] };
  }

  const minValue = Math.min(...values, 0);
  const maxValue = Math.max(...values, 0);
  const range = Math.max(1, maxValue - minValue);
  const step = niceStep(range / tickCount);
  const min = Math.floor(minValue / step) * step;
  const max = Math.ceil(maxValue / step) * step || step;
  const ticks: number[] = [];

  for (let value = min; value <= max + step / 2; value += step) {
    ticks.push(value);
  }

  return { min, max, ticks };
}

export function formatCompactValue(
  value: number,
  locale = "ar-AE-u-nu-arab",
  prefix = "",
  suffix = "",
) {
  const formatted = new Intl.NumberFormat(locale, {
    notation: Math.abs(value) >= 10000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) >= 10000 ? 1 : 0,
  }).format(value);

  return `${prefix}${formatted}${suffix}`;
}

export function formatFullValue(
  value: number,
  locale = "ar-AE-u-nu-arab",
  prefix = "",
  suffix = "",
) {
  return `${prefix}${new Intl.NumberFormat(locale).format(value)}${suffix}`;
}

export function estimateLabelStep(total: number) {
  if (total <= 14) return 1;
  if (total <= 28) return 2;
  return Math.ceil(total / 14);
}

export function buildChartDatasetSchema(params: {
  chart?: ChartApiResponse | null;
  data: NormalizedChartData;
  title: string;
  description?: string;
  chartType?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
}) {
  return buildCanonicalChartDatasetSchema(params as any);
}

export function jsonLd(value: Record<string, unknown>) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
