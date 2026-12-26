import type {
  ChartApiResponse,
  ChartData,
  ChartMasterApiItem,
  ChartRow,
  ChartSeries,
  OrgChartEdge,
  OrgChartNode,
  SupportedChartType,
} from "./types";
import { normalizeChartData, parseChartNumber } from "./utils";

const MAX_CHARTS_PER_SECTION = 12;
const MAX_ROWS = 200;
const MAX_SERIES = 12;
const MAX_NODES = 250;
const MAX_EDGES = 500;
const MAX_JSON_LENGTH = 1_000_000;
const MAX_ABSOLUTE_POSITION = 100_000;
const RESERVED_ROW_FIELDS = new Set([
  "name",
  "label",
  "color",
  "x",
  "y",
  "series_id",
  "seriesId",
]);

export interface ChartRegistryDefinition {
  family: "quantitative" | "diagram";
  schemaName: string;
}

export const CHART_REGISTRY: Record<
  SupportedChartType,
  ChartRegistryDefinition
> = {
  bar: { family: "quantitative", schemaName: "Bar chart" },
  line: { family: "quantitative", schemaName: "Line chart" },
  area: { family: "quantitative", schemaName: "Area chart" },
  pie: { family: "quantitative", schemaName: "Pie chart" },
  radar: { family: "quantitative", schemaName: "Radar chart" },
  scatter: { family: "quantitative", schemaName: "Scatter chart" },
  composed: { family: "quantitative", schemaName: "Composed chart" },
  flow: { family: "diagram", schemaName: "Flow chart" },
  org: { family: "diagram", schemaName: "Organization chart" },
};

const TYPE_ALIASES: Record<string, SupportedChartType> = {
  bar: "bar",
  bar_chart: "bar",
  line: "line",
  line_chart: "line",
  area: "area",
  area_chart: "area",
  pie: "pie",
  pie_chart: "pie",
  doughnut: "pie",
  donut: "pie",
  radar: "radar",
  radar_chart: "radar",
  scatter: "scatter",
  scatter_chart: "scatter",
  composed: "composed",
  composed_chart: "composed",
  combo: "composed",
  combination: "composed",
  flow: "flow",
  flowchart: "flow",
  flow_chart: "flow",
  org: "org",
  org_chart: "org",
  organization: "org",
  organization_chart: "org",
  organisational_chart: "org",
  organizational_chart: "org",
};

export type ChartRejectionReason =
  | "invalid-payload"
  | "unsupported-type"
  | "invalid-data"
  | "data-limit-exceeded"
  | "insufficient-data"
  | "duplicate-chart"
  | "section-limit-exceeded";

export interface PreparedChart {
  type: SupportedChartType;
  chart: ChartApiResponse;
  key: string;
  sectionIndex: number | null;
  valuePrefix: string;
  valueSuffix: string;
  locale: string;
}

export type ChartPreparationResult =
  | { ok: true; value: PreparedChart }
  | { ok: false; reason: ChartRejectionReason };

export interface ChartCollectionPreparation {
  charts: PreparedChart[];
  rejected: Array<{
    index: number;
    reason: ChartRejectionReason;
  }>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanString(value: unknown, maxLength = 500): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.trim();
  return cleaned ? cleaned.slice(0, maxLength) : undefined;
}

function cleanId(value: unknown): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const cleaned = String(value).trim();
  return cleaned ? cleaned.slice(0, 120) : undefined;
}

function cleanHexColor(value: unknown): string | undefined {
  const color = cleanString(value, 7);
  return color && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)
    ? color
    : undefined;
}

function parseData(value: unknown): Record<string, unknown> | null {
  if (isRecord(value)) return value;
  if (typeof value !== "string" || value.length > MAX_JSON_LENGTH) return null;

  try {
    const parsed: unknown = JSON.parse(value);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function normalizeSeries(value: unknown): ChartSeries[] | null {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) return null;
  if (value.length > MAX_SERIES) return null;

  const seen = new Set<string>();

  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    const id = cleanId(item.id);
    if (!id || seen.has(id)) return [];
    seen.add(id);

    return [
      {
        id,
        name: cleanString(item.name, 120),
        color: cleanHexColor(item.color),
        prefix:
          cleanString(item.prefix, 20) || cleanString(item.value_prefix, 20),
        suffix:
          cleanString(item.suffix, 20) || cleanString(item.value_suffix, 20),
      },
    ];
  });
}

function getInferredSeriesIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const ids = new Set<string>();
  value.forEach((item) => {
    if (!isRecord(item)) return;

    Object.keys(item).forEach((key) => {
      const id = cleanId(key);
      if (!id || RESERVED_ROW_FIELDS.has(key)) return;
      ids.add(id);
    });
  });

  return Array.from(ids);
}

function normalizeRows(
  value: unknown,
  seriesIds: Set<string>,
): ChartRow[] | null {
  if (!Array.isArray(value)) return null;
  if (value.length > MAX_ROWS) return null;

  return value.flatMap((item, index) => {
    if (!isRecord(item)) return [];
    const row: ChartRow = {
      name:
        cleanString(item.name, 160) ||
        cleanString(item.label, 160) ||
        `Row ${index + 1}`,
    };

    seriesIds.forEach((key) => {
      const cell = item[key];
      if (typeof cell === "string") row[key] = cell.slice(0, 100);
      else if (typeof cell === "number" && Number.isFinite(cell))
        row[key] = cell;
      else if (cell === null) row[key] = null;
    });

    const color = cleanHexColor(item.color);
    if (color) row.color = color;

    ["x", "y"].forEach((key) => {
      const cell = item[key];
      if (typeof cell === "number" && Number.isFinite(cell)) row[key] = cell;
      else if (typeof cell === "string") row[key] = cell.slice(0, 100);
    });

    const seriesId = cleanId(item.series_id) || cleanId(item.seriesId);
    if (seriesId) row.series_id = seriesId;

    return [row];
  });
}

function normalizeNodes(value: unknown): OrgChartNode[] | null {
  if (!Array.isArray(value)) return null;
  if (value.length > MAX_NODES) return null;

  const seen = new Set<string>();

  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    const id = cleanId(item.id);
    if (!id || seen.has(id)) return [];
    seen.add(id);

    const rawData =
      typeof item.data === "string"
        ? { name: item.data }
        : isRecord(item.data)
          ? item.data
          : {};
    const data = {
      name: cleanString(rawData.name, 160),
      label: cleanString(rawData.label, 160),
      title: cleanString(rawData.title, 160),
      description: cleanString(rawData.description, 300),
      subtitle: cleanString(rawData.subtitle, 200),
      category: cleanString(rawData.category, 80),
      shape: cleanString(rawData.shape, 40),
      nodeType: cleanString(rawData.nodeType, 40),
      kind: cleanString(rawData.kind, 40),
      type: cleanString(rawData.type, 40),
      color: cleanHexColor(rawData.color),
      borderColor: cleanHexColor(rawData.borderColor),
    };
    const position = isRecord(item.position)
      ? {
          x:
            typeof item.position.x === "number" &&
            Number.isFinite(item.position.x) &&
            Math.abs(item.position.x) <= MAX_ABSOLUTE_POSITION
              ? item.position.x
              : undefined,
          y:
            typeof item.position.y === "number" &&
            Number.isFinite(item.position.y) &&
            Math.abs(item.position.y) <= MAX_ABSOLUTE_POSITION
              ? item.position.y
              : undefined,
        }
      : undefined;

    return [
      {
        id,
        type: cleanString(item.type, 40),
        data,
        position,
      },
    ];
  });
}

function normalizeEdges(
  value: unknown,
  nodeIds: Set<string>,
): OrgChartEdge[] | null {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) return null;
  if (value.length > MAX_EDGES) return null;

  const seen = new Set<string>();

  return value.flatMap((item, index) => {
    if (!isRecord(item)) return [];
    const source = cleanId(item.source);
    const target = cleanId(item.target);
    if (!source || !target || !nodeIds.has(source) || !nodeIds.has(target))
      return [];
    const id = cleanId(item.id) || `${source}-${target}-${index}`;
    if (seen.has(id)) return [];
    seen.add(id);
    const edgeData = isRecord(item.data) ? item.data : {};

    return [
      {
        id,
        source,
        target,
        type: cleanString(item.type, 40),
        label: cleanString(item.label, 80),
        data: { label: cleanString(edgeData.label, 80) },
      },
    ];
  });
}

function normalizeQuantitativeData(
  rawData: Record<string, unknown>,
): ChartData | null {
  const declaredSeries = normalizeSeries(rawData.series);
  if (!declaredSeries) return null;

  const inferredSeriesIds = declaredSeries.length
    ? []
    : getInferredSeriesIds(rawData.rows);
  if (inferredSeriesIds.length > MAX_SERIES) return null;

  const series = declaredSeries.length
    ? declaredSeries
    : inferredSeriesIds.map((id, index) => ({
        id,
        name: `Series ${index + 1}`,
      }));
  const rows = normalizeRows(
    rawData.rows,
    new Set(series.map((item) => item.id)),
  );
  if (!rows) return null;

  return { rows, series };
}

function normalizeDiagramData(
  rawData: Record<string, unknown>,
): ChartData | null {
  const nodes = normalizeNodes(rawData.nodes);
  if (!nodes) return null;
  const edges = normalizeEdges(
    rawData.edges,
    new Set(nodes.map((node) => node.id)),
  );
  if (!edges) return null;

  return { nodes, edges };
}

function exceedsDataLimits(
  type: SupportedChartType,
  rawData: Record<string, unknown>,
) {
  if (CHART_REGISTRY[type].family === "diagram") {
    return (
      (Array.isArray(rawData.nodes) && rawData.nodes.length > MAX_NODES) ||
      (Array.isArray(rawData.edges) && rawData.edges.length > MAX_EDGES)
    );
  }

  return (
    (Array.isArray(rawData.rows) && rawData.rows.length > MAX_ROWS) ||
    (Array.isArray(rawData.series) && rawData.series.length > MAX_SERIES) ||
    ((!Array.isArray(rawData.series) || rawData.series.length === 0) &&
      getInferredSeriesIds(rawData.rows).length > MAX_SERIES)
  );
}

function isDataSufficient(type: SupportedChartType, data: ChartData) {
  if (CHART_REGISTRY[type].family === "diagram") {
    return Boolean(data.nodes?.length);
  }

  if (type === "scatter") {
    const seriesIds = new Set((data.series || []).map((item) => item.id));
    const hasCoordinatePoint = (data.rows || []).some((row) => {
      const seriesId =
        typeof row.series_id === "string" ? row.series_id : undefined;

      return (
        parseChartNumber(row.x) !== null &&
        parseChartNumber(row.y) !== null &&
        (!seriesId || seriesIds.has(seriesId))
      );
    });

    if (hasCoordinatePoint && seriesIds.size) return true;
  }

  const normalized = normalizeChartData(data);
  if (
    !normalized.rows.length ||
    !normalized.series.length ||
    !normalized.values.length
  )
    return false;
  if (type === "radar" && normalized.rows.length < 3) return false;
  if (type === "composed") {
    if (normalized.series.length < 2) return false;
    const unitGroups = new Set(
      normalized.series.map(
        (series) => `${series.valuePrefix}\u0000${series.valueSuffix}`,
      ),
    );
    if (unitGroups.size > 2) return false;
  }
  if (type === "pie" && !normalized.values.some((value) => value > 0))
    return false;

  return true;
}

function resolveLocale(value: unknown) {
  const locale = cleanString(value, 20) || "en-US";

  try {
    new Intl.NumberFormat(locale).format(1);
    return locale;
  } catch {
    return "en-US";
  }
}

function inferValueFormat(source: Record<string, unknown>, data: ChartData) {
  const explicitPrefix = cleanString(source.value_prefix, 20);
  const explicitSuffix = cleanString(source.value_suffix, 20);
  if (explicitPrefix || explicitSuffix) {
    return {
      valuePrefix: explicitPrefix || "",
      valueSuffix: explicitSuffix || "",
    };
  }

  const hasSeriesSpecificFormat = (data.series || []).some(
    (series) =>
      cleanString(series.prefix, 20) ||
      cleanString(series.suffix, 20) ||
      cleanString(series.value_prefix, 20) ||
      cleanString(series.value_suffix, 20),
  );
  if (hasSeriesSpecificFormat) {
    return { valuePrefix: "", valueSuffix: "" };
  }

  const searchableText = JSON.stringify({
    name: source.name || source.chart_master_name || source.slug,
    data,
  }).toLowerCase();

  if (searchableText.includes("\u20ac") || searchableText.includes("eur")) {
    return { valuePrefix: "\u20ac", valueSuffix: "" };
  }
  if (
    searchableText.includes("aed") ||
    searchableText.includes("درهم") ||
    searchableText.includes("د.إ")
  ) {
    return { valuePrefix: "AED ", valueSuffix: "" };
  }
  if (searchableText.includes("%") || searchableText.includes("percent")) {
    return { valuePrefix: "", valueSuffix: "%" };
  }

  return { valuePrefix: "", valueSuffix: "" };
}

function resolveSectionIndex(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);

  return Number.isInteger(parsed) && parsed >= 0 && parsed <= 10_000
    ? parsed
    : null;
}

export function getSupportedChartType(
  value: unknown,
): SupportedChartType | null {
  const normalized = cleanString(value, 80)
    ?.toLowerCase()
    .replace(/[\s-]+/g, "_");

  return normalized ? TYPE_ALIASES[normalized] || null : null;
}

export function prepareChart(value: unknown): ChartPreparationResult {
  if (!isRecord(value)) return { ok: false, reason: "invalid-payload" };

  const type = getSupportedChartType(value.chart_type);
  if (!type) return { ok: false, reason: "unsupported-type" };

  const rawData = parseData(value.data);
  if (!rawData) return { ok: false, reason: "invalid-data" };
  if (exceedsDataLimits(type, rawData)) {
    return { ok: false, reason: "data-limit-exceeded" };
  }

  const data =
    CHART_REGISTRY[type].family === "diagram"
      ? normalizeDiagramData(rawData)
      : normalizeQuantitativeData(rawData);
  if (!data) return { ok: false, reason: "invalid-data" };
  if (!isDataSufficient(type, data))
    return { ok: false, reason: "insufficient-data" };

  const id =
    typeof value.id === "string" || typeof value.id === "number"
      ? value.id
      : undefined;
  const slug = cleanString(value.slug, 160);
  const chartTitle = cleanString(value.title, 200);
  const chartMasterName = cleanString(value.chart_master_name, 200);
  const chartName = cleanString(value.name, 200);
  const title = chartTitle || chartMasterName || chartName || slug;
  const { valuePrefix, valueSuffix } = inferValueFormat(value, data);
  const sectionIndex = resolveSectionIndex(value.section_index);
  const sectionTitle = cleanString(value.section_title, 300);
  const sectionDescription = cleanString(value.section_description, 10_000);
  const chart: ChartApiResponse = {
    id,
    slug,
    chart_type: type,
    chart_master_name: title,
    title: chartTitle || sectionTitle || null,
    name: chartName || null,
    data,
    section_index: sectionIndex,
    section_title: sectionTitle,
    section_description: sectionDescription,
  };

  return {
    ok: true,
    value: {
      type,
      chart,
      key: String(id ?? slug ?? `${type}-${title || "chart"}`),
      sectionIndex,
      valuePrefix,
      valueSuffix,
      locale: resolveLocale(value.locale),
    },
  };
}

export function prepareChartCollectionResult(
  value: unknown,
): ChartCollectionPreparation {
  if (!Array.isArray(value)) {
    return { charts: [], rejected: [{ index: -1, reason: "invalid-payload" }] };
  }

  const keys = new Set<string>();
  const charts: PreparedChart[] = [];
  const rejected: ChartCollectionPreparation["rejected"] = [];

  value.forEach((item, index) => {
    if (index >= MAX_CHARTS_PER_SECTION) {
      rejected.push({ index, reason: "section-limit-exceeded" });
      return;
    }

    const result = prepareChart(item);
    if (result.ok === false) {
      rejected.push({ index, reason: result.reason });
      return;
    }
    if (keys.has(result.value.key)) {
      rejected.push({ index, reason: "duplicate-chart" });
      return;
    }

    keys.add(result.value.key);
    charts.push(result.value);
  });

  return { charts, rejected };
}

export function prepareChartCollection(value: unknown): PreparedChart[] {
  return prepareChartCollectionResult(value).charts;
}

export type { ChartMasterApiItem };
