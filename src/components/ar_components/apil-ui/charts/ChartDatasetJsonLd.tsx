import type { ChartApiResponse, ChartData } from "./types";
import {
  buildChartDatasetSchema,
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
}: ChartDatasetJsonLdProps) {
  const resolvedTitle = resolveChartTitle(chart, title);
  const normalizedData = normalizeChartData(resolveChartData(chart, data));

  if (
    normalizedData.rows.length === 0 ||
    normalizedData.series.length === 0 ||
    normalizedData.values.length === 0
  )
    return null;

  return (
    <script
      id={id || `${chart?.slug || chart?.id || "chart"}-dataset-jsonld`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLd(
          buildChartDatasetSchema({
            chart,
            data: normalizedData,
            title: resolvedTitle,
            description,
            chartType,
            valuePrefix,
            valueSuffix,
            xAxisLabel,
            yAxisLabel,
          }),
        ),
      }}
    />
  );
}
