import type { ChartApiResponse, ChartData } from "./types";
import {
  buildChartDatasetSchema,
  buildDiagramChartDatasetSchema,
  jsonLd,
  normalizeChartData,
  resolveChartData,
  resolveChartTitle,
} from "./utils";

interface ChartDatasetJsonLdProps {
  id?: string;
  chart?: ChartApiResponse | null;
  data?: ChartData | null;
  title?: string;
  description?: string;
  chartType?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  diagramValues?: Array<{ name: string; value?: string }>;
}

export default function ChartDatasetJsonLd({
  id,
  chart,
  data,
  title,
  description,
  chartType,
  valuePrefix,
  valueSuffix,
  xAxisLabel,
  yAxisLabel,
  diagramValues,
}: ChartDatasetJsonLdProps) {
  const resolvedTitle = resolveChartTitle(chart, title);
  const normalizedData = diagramValues
    ? null
    : normalizeChartData(resolveChartData(chart, data));

  if (diagramValues ? diagramValues.length === 0 : !normalizedData) return null;

  if (
    normalizedData &&
    (normalizedData.rows.length === 0 ||
      normalizedData.series.length === 0 ||
      normalizedData.values.length === 0)
  ) {
    return null;
  }

  const schema = diagramValues
    ? buildDiagramChartDatasetSchema({
        chart,
        title: resolvedTitle,
        description,
        chartType: chartType || "Diagram",
        items: diagramValues,
      })
    : buildChartDatasetSchema({
        chart,
        data: normalizedData!,
        title: resolvedTitle,
        description,
        chartType,
        valuePrefix,
        valueSuffix,
        xAxisLabel,
        yAxisLabel,
      });

  return (
    <script
      id={id || `${chart?.slug || chart?.id || "chart"}-dataset-jsonld`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLd(schema),
      }}
    />
  );
}
