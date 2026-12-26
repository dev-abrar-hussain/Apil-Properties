import type {
  ChartMasterApiItem,
  ChartSectionApiData,
  ChartSectionApiGroup,
  ChartSectionApiPayload,
} from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isChartSectionApiGroup(value: unknown): value is ChartSectionApiGroup {
  return isRecord(value);
}

function isChartMasterApiItem(value: unknown): value is ChartMasterApiItem {
  return isRecord(value);
}

function getChartKey(chart: ChartMasterApiItem, index: number) {
  return (
    chart.id ??
    chart.slug ??
    `${chart.chart_type || "chart"}-${chart.chart_master_name || chart.name || index}`
  );
}

function deduplicateCharts(charts: ChartMasterApiItem[]) {
  const seen = new Set<string | number>();

  return charts.filter((chart, index) => {
    const key = getChartKey(chart, index);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function normalizeChartSectionApiData(
  source?: any,
): ChartSectionApiData {
  if (!source) {
    return {
      chart_master_data: null,
      chart_masters: null,
    };
  }

  const rawMasterData =
    source.chart_master_data ??
    source.chart_master ??
    (isRecord(source) &&
    (typeof source.title === "string" || typeof source.description === "string")
      ? source
      : null);
  const groups = Array.isArray(rawMasterData)
    ? rawMasterData.filter(isChartSectionApiGroup)
    : [];
  const nestedCharts = groups.flatMap((group, sectionIndex) =>
    Array.isArray(group.charts)
      ? group.charts.filter(isChartMasterApiItem).map((chart) => ({
          ...chart,
          section_index: chart.section_index ?? sectionIndex,
          section_title: chart.section_title ?? group.title ?? null,
          section_description:
            chart.section_description ?? group.description ?? null,
        }))
      : [],
  );

  const rawTopLevelCharts =
    source.chart_masters ??
    (Array.isArray((source as any).charts) ? (source as any).charts : null) ??
    (Array.isArray((source as any).slugs) ? (source as any).slugs : null) ??
    (isRecord(rawMasterData) && Array.isArray((rawMasterData as any).slugs)
      ? (rawMasterData as any).slugs
      : null) ??
    (isRecord(rawMasterData) && Array.isArray((rawMasterData as any).charts)
      ? (rawMasterData as any).charts
      : null) ??
    [];

  const topLevelCharts = Array.isArray(rawTopLevelCharts)
    ? rawTopLevelCharts.filter(isChartMasterApiItem)
    : [];
  const charts = deduplicateCharts([...topLevelCharts, ...nestedCharts]);
  const firstGroupWithContent = groups.find(
    (group) => group.title || group.description,
  );
  const sectionContent = Array.isArray(rawMasterData)
    ? firstGroupWithContent
      ? {
          title: firstGroupWithContent.title || null,
          description: firstGroupWithContent.description || null,
        }
      : null
    : isRecord(rawMasterData)
      ? {
          title:
            typeof rawMasterData.title === "string"
              ? rawMasterData.title
              : null,
          description:
            typeof rawMasterData.description === "string"
              ? rawMasterData.description
              : null,
        }
      : null;

  return {
    chart_master_data: sectionContent,
    chart_masters: charts.length ? charts : null,
  };
}

function hasAttachedCharts(
  source?: ChartSectionApiData | null,
): source is ChartSectionApiData {
  return (
    Array.isArray(source?.chart_masters) && source.chart_masters.length > 0
  );
}

export function resolveChartSectionApiData(
  ...sources: Array<ChartSectionApiPayload | null | undefined>
): ChartSectionApiData {
  const source = sources
    .map((item) => normalizeChartSectionApiData(item))
    .find(hasAttachedCharts);

  if (!source) {
    return {
      chart_master_data: null,
      chart_masters: null,
    };
  }

  return {
    chart_master_data: source.chart_master_data || null,
    chart_masters: source.chart_masters,
  };
}
