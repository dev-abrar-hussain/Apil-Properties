import type {
  ChartApiResponse,
  ChartData,
  ChartRow,
  ChartSeries,
  NormalizedChartData,
  NormalizedSeries,
} from "./types";
import {
  safeSchemaFirstSentence,
  safeSchemaName,
} from "@/utils/structured-data";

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

export function getChartColor(index: number) {
  return DEFAULT_COLORS[Math.abs(index) % DEFAULT_COLORS.length];
}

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
  if (!value) return "Chart";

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
  return (
    title ||
    chart?.title ||
    chart?.section_title ||
    humanizeChartName(chart?.chart_master_name || chart?.name || chart?.slug)
  );
}

export function resolveChartId(
  chart?: ChartApiResponse | null,
  title?: string,
  id?: string,
) {
  if (id) return id;
  if (chart?.slug) {
    const slug = slugify(chart.slug);
    if (slug) return `chart-${slug}`;
  }
  if (chart?.id) return `chart-${chart.id}`;

  return `chart-${slugify(title || "data-visualization") || "data-visualization"}`;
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

export function localizeChartText(value: string, locale = "en-US") {
  if (!/^ar(?:-|$)/i.test(locale)) return value;

  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  return value.replace(/[0-9]/g, (digit) => arabicDigits[Number(digit)]);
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
    name: `Series ${index + 1}`,
    color: DEFAULT_COLORS[index % DEFAULT_COLORS.length],
    prefix: "",
    suffix: "",
  }));
}

function resolveSeriesPrefix(series: ChartSeries) {
  return series.prefix?.trim() || series.value_prefix?.trim() || "";
}

function resolveSeriesSuffix(series: ChartSeries) {
  return series.suffix?.trim() || series.value_suffix?.trim() || "";
}

export function normalizeChartData(
  input?: ChartData | null,
  locale = "en-US",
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
      name: localizeChartText(
        item.name?.trim() || `Series ${index + 1}`,
        locale,
      ),
      color:
        item.color?.trim() || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
      valuePrefix: resolveSeriesPrefix(item),
      valueSuffix: resolveSeriesSuffix(item),
    }));

  const rows = sourceRows.map((row) => {
    const values = series.reduce<Record<string, number | null>>((acc, item) => {
      acc[item.id] = parseChartNumber(row[item.id]);
      return acc;
    }, {});

    return {
      name: localizeChartText(row.name || "", locale),
      values,
      color:
        typeof row.color === "string" &&
        /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(row.color)
          ? row.color
          : undefined,
    };
  });

  const values = rows.flatMap((row) =>
    series
      .map((item) => row.values[item.id])
      .filter((value): value is number => value !== null),
  );

  return { rows, series, values };
}

export function resolveSharedSeriesFormat(
  series: NormalizedSeries[],
  fallbackPrefix = "",
  fallbackSuffix = "",
) {
  const formats = new Set(
    series.map((item) => `${item.valuePrefix}\u0000${item.valueSuffix}`),
  );

  if (formats.size === 1 && series.length > 0) {
    return {
      valuePrefix: series[0].valuePrefix || fallbackPrefix,
      valueSuffix: series[0].valueSuffix || fallbackSuffix,
    };
  }

  return { valuePrefix: fallbackPrefix, valueSuffix: fallbackSuffix };
}

export function formatSeriesLabel(series: NormalizedSeries) {
  const unit = `${series.valuePrefix}${series.valueSuffix}`.trim();
  return unit ? `${series.name} (${unit})` : series.name;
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
  locale = "en-US",
  prefix = "",
  suffix = "",
) {
  let formatter: Intl.NumberFormat;
  const maximumFractionDigits =
    Math.abs(value) >= 10000
      ? 1
      : Number.isInteger(value)
        ? 0
        : Math.abs(value) < 10
          ? 2
          : 1;

  try {
    formatter = new Intl.NumberFormat(locale, {
      notation: Math.abs(value) >= 10000 ? "compact" : "standard",
      maximumFractionDigits,
    });
  } catch {
    formatter = new Intl.NumberFormat("en-US", {
      notation: Math.abs(value) >= 10000 ? "compact" : "standard",
      maximumFractionDigits,
    });
  }

  return `${prefix}${formatter.format(value)}${suffix}`;
}

export function formatFullValue(
  value: number,
  locale = "en-US",
  prefix = "",
  suffix = "",
) {
  try {
    return `${prefix}${new Intl.NumberFormat(locale).format(value)}${suffix}`;
  } catch {
    return `${prefix}${new Intl.NumberFormat("en-US").format(value)}${suffix}`;
  }
}

export function estimateLabelStep(total: number) {
  if (total <= 14) return 1;
  if (total <= 28) return 2;
  return Math.ceil(total / 14);
}

export function buildComposedChartDatasetSchema(params: {
  chart?: ChartApiResponse | null;
  data: NormalizedChartData;
  title: string;
  description?: string;
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  const {
    chart,
    data,
    title,
    description,
    valuePrefix = "",
    valueSuffix = "",
  } = params;

  const identifier = chart?.id
    ? String(chart.id)
    : chart?.slug || "chart-dataset";

  const datasetDescription =
    getDatasetDescription(description) ||
    getDatasetDescription(chart?.section_description) ||
    `${title} dataset.`;

  const globalUnitText = `${valuePrefix}${valueSuffix}`.trim() || undefined;

  const topVariableMeasured = data.series.map((s) => ({
    "@type": "PropertyValue",
    name: s.name,
    value: `${s.name} data`,
  }));

  const seriesNamesList = data.series.map((s) => s.name).join(", ");

  const hasPart = data.rows.map((row) => {
    const rowId =
      row.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "period";

    const rowVariableMeasured = data.series
      .map((s) => {
        const val = row.values[s.id];
        if (val === null || val === undefined) return null;

        const itemUnit =
          `${s.valuePrefix || ""}${s.valueSuffix || ""}`.trim() ||
          globalUnitText ||
          undefined;

        return {
          "@type": "PropertyValue",
          name: s.name,
          value: val,
          ...(itemUnit ? { unitText: itemUnit } : {}),
        };
      })
      .filter(Boolean);

    return {
      "@type": "Dataset",
      identifier: rowId,
      name: row.name,
      description: `${row.name} ${seriesNamesList} data.`,
      variableMeasured: rowVariableMeasured,
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    identifier,
    name: title,
    description: datasetDescription,
    variableMeasured: topVariableMeasured,
    hasPart,
  };
}

export function buildScatterChartDatasetSchema(params: {
  chart?: ChartApiResponse | null;
  data: NormalizedChartData;
  title: string;
  description?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  const {
    chart,
    data,
    title,
    description,
    xAxisLabel = "X value",
    yAxisLabel = "Y value",
  } = params;

  const identifier = chart?.id
    ? String(chart.id)
    : chart?.slug || "scatter-chart-dataset";

  const datasetDescription =
    getDatasetDescription(description) ||
    getDatasetDescription(chart?.section_description) ||
    `${title} dataset.`;

  const datasetObj = {
    "@type": "Dataset",
    "@id": "#scatter-dataset",
    identifier,
    name: title,
    description: datasetDescription,
    variableMeasured: [
      {
        "@type": "PropertyValue",
        name: xAxisLabel,
      },
      {
        "@type": "PropertyValue",
        name: yAxisLabel,
      },
      {
        "@type": "PropertyValue",
        name: "Series",
      },
    ],
  };

  const observations: Array<Record<string, unknown>> = [];
  let pointIndex = 1;

  data.rows.forEach((row, rowIndex) => {
    data.series.forEach((s) => {
      const val = row.values[s.id];
      if (val !== null && val !== undefined) {
        const rawX = (row as any).x;
        const xVal =
          typeof rawX === "number"
            ? rawX
            : parseFloat(String(rawX || row.name || rowIndex + 1)) ||
              rowIndex + 1;
        const yVal =
          typeof val === "number" ? val : parseFloat(String(val)) || 0;
        const seriesName = s.name || "Points";

        observations.push({
          "@type": "Observation",
          "@id": `#point-${pointIndex}`,
          name: `${seriesName} — ${xVal}, ${yVal}`,
          variableMeasured: `${xAxisLabel} and ${yAxisLabel} values`,
          value: xVal,
          additionalProperty: {
            "@type": "PropertyValue",
            name: yAxisLabel,
            value: yVal,
          },
          observationAbout: {
            "@type": "Thing",
            name: seriesName,
          },
        });
        pointIndex += 1;
      }
    });
  });

  return {
    "@context": "https://schema.org",
    "@graph": [datasetObj, ...observations],
  };
}

export function buildRadarChartDatasetSchema(params: {
  chart?: ChartApiResponse | null;
  data: NormalizedChartData;
  title: string;
  description?: string;
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  const {
    chart,
    data,
    title,
    description,
    valuePrefix = "",
    valueSuffix = "",
  } = params;

  const identifier = chart?.id
    ? String(chart.id)
    : chart?.slug || "radar-chart-dataset";

  const datasetDescription =
    getDatasetDescription(description) ||
    getDatasetDescription(chart?.section_description) ||
    `${title} dataset.`;

  const globalUnitText = `${valuePrefix}${valueSuffix}`.trim() || undefined;

  const variableMeasured: Array<Record<string, unknown>> = [];

  data.rows.forEach((row) => {
    data.series.forEach((s) => {
      const val = row.values[s.id];
      if (val !== null && val !== undefined) {
        const itemUnit =
          `${s.valuePrefix || ""}${s.valueSuffix || ""}`.trim() ||
          globalUnitText ||
          undefined;

        const nameLabel =
          data.series.length === 1 ? row.name : `${s.name} - ${row.name}`;

        variableMeasured.push({
          "@type": "PropertyValue",
          name: nameLabel,
          value: val,
          ...(itemUnit ? { unitText: itemUnit } : {}),
        });
      }
    });
  });

  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    identifier,
    name: title,
    description: datasetDescription,
    measurementTechnique: "Radar chart",
    variableMeasured,
  };
}

export function buildPieChartDatasetSchema(params: {
  chart?: ChartApiResponse | null;
  data: NormalizedChartData;
  title: string;
  description?: string;
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  const {
    chart,
    data,
    title,
    description,
    valuePrefix = "",
    valueSuffix = "",
  } = params;

  const identifier = chart?.id
    ? String(chart.id)
    : chart?.slug || "pie-chart-dataset";

  const datasetDescription =
    getDatasetDescription(description) ||
    getDatasetDescription(chart?.section_description) ||
    `${title} dataset.`;

  const globalUnitText = `${valuePrefix}${valueSuffix}`.trim() || undefined;

  const variableMeasured: Array<Record<string, unknown>> = [];
  const isSingleSeries = data.series.length === 1;

  data.rows.forEach((row) => {
    data.series.forEach((s) => {
      const val = row.values[s.id];
      if (val !== null && val !== undefined) {
        const itemUnit =
          `${s.valuePrefix || ""}${s.valueSuffix || ""}`.trim() ||
          globalUnitText ||
          undefined;

        const nameLabel = isSingleSeries ? row.name : `${row.name} - ${s.name}`;

        variableMeasured.push({
          "@type": "PropertyValue",
          name: nameLabel,
          value: val,
          ...(itemUnit ? { unitText: itemUnit } : {}),
        });
      }
    });
  });

  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    identifier,
    name: title,
    description: datasetDescription,
    measurementTechnique: "Pie chart",
    variableMeasured,
  };
}

export function buildAreaChartDatasetSchema(params: {
  chart?: ChartApiResponse | null;
  data: NormalizedChartData;
  title: string;
  description?: string;
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  const {
    chart,
    data,
    title,
    description,
    valuePrefix = "",
    valueSuffix = "",
  } = params;

  const identifier = chart?.id
    ? String(chart.id)
    : chart?.slug || "area-chart-dataset";

  const datasetDescription =
    getDatasetDescription(description) ||
    getDatasetDescription(chart?.section_description) ||
    `${title} dataset.`;

  const globalUnitText = `${valuePrefix}${valueSuffix}`.trim() || undefined;

  const variableMeasured: Array<Record<string, unknown>> = [];
  const isSingleSeries = data.series.length === 1;

  data.rows.forEach((row) => {
    data.series.forEach((s) => {
      const val = row.values[s.id];
      if (val !== null && val !== undefined) {
        const itemUnit =
          `${s.valuePrefix || ""}${s.valueSuffix || ""}`.trim() ||
          globalUnitText ||
          undefined;

        const nameLabel = isSingleSeries ? row.name : `${row.name} - ${s.name}`;

        variableMeasured.push({
          "@type": "PropertyValue",
          name: nameLabel,
          value: val,
          ...(itemUnit ? { unitText: itemUnit } : {}),
        });
      }
    });
  });

  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    identifier,
    name: title,
    description: datasetDescription,
    measurementTechnique: "Area chart",
    variableMeasured,
  };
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
  const {
    chart,
    data,
    title,
    description,
    chartType = "Bar",
    valuePrefix = "",
    valueSuffix = "",
  } = params;

  if (chartType === "Composed") {
    return buildComposedChartDatasetSchema(params);
  }

  if (chartType === "Scatter") {
    return buildScatterChartDatasetSchema(params);
  }

  if (chartType === "Radar") {
    return buildRadarChartDatasetSchema(params);
  }

  if (chartType === "Pie") {
    return buildPieChartDatasetSchema(params);
  }

  if (chartType === "Area") {
    return buildAreaChartDatasetSchema(params);
  }

  const identifier = chart?.id
    ? String(chart.id)
    : chart?.slug || "chart-dataset";

  const datasetDescription =
    getDatasetDescription(description) ||
    getDatasetDescription(chart?.section_description) ||
    `${title} dataset.`;

  const unitText = `${valuePrefix}${valueSuffix}`.trim() || undefined;

  const variableMeasured: Array<Record<string, unknown>> = [];
  const isSingleSeries = data.series.length === 1;

  data.rows.forEach((row) => {
    data.series.forEach((s) => {
      const val = row.values[s.id];
      if (val !== null && val !== undefined) {
        const itemUnit =
          unitText ||
          `${s.valuePrefix || ""}${s.valueSuffix || ""}`.trim() ||
          undefined;

        const nameLabel = isSingleSeries
          ? row.name
          : data.rows.length === 1
            ? s.name
            : `${row.name} - ${s.name}`;

        variableMeasured.push({
          "@type": "PropertyValue",
          name: nameLabel,
          value: val,
          ...(itemUnit ? { unitText: itemUnit } : {}),
        });
      }
    });
  });

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    identifier,
    name: title,
    description: datasetDescription,
  };

  if (chartType === "Bar") {
    schema.measurementTechnique = "Bar chart";
  }

  schema.variableMeasured = variableMeasured;

  return schema;
}

export function buildDiagramChartDatasetSchema(params: {
  chart?: ChartApiResponse | null;
  title: string;
  description?: string;
  chartType: string;
  items: Array<{ name: string; value?: string }>;
}) {
  const { chart, title, description, chartType, items } = params;
  const identifier = chart?.id
    ? String(chart.id)
    : chart?.slug || "chart-dataset";
  const datasetDescription =
    getDatasetDescription(description) ||
    getDatasetDescription(chart?.section_description) ||
    `${title} dataset.`;

  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    identifier,
    name: safeSchemaName(title),
    description: datasetDescription,
    measurementTechnique: `${chartType} chart`,
    variableMeasured: items
      .map((item) => {
        const name = safeSchemaName(item.name);
        if (!name) return null;

        return {
          "@type": "PropertyValue",
          name,
          value: safeSchemaFirstSentence(item.value, name),
        };
      })
      .filter(Boolean),
  };
}

export function getDatasetDescription(description?: string | null): string {
  return safeSchemaFirstSentence(description);
}

export function jsonLd(value: Record<string, unknown>) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
