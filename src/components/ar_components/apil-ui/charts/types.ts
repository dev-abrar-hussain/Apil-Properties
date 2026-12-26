export type ChartValue = string | number | null | undefined;

export interface ChartSeries {
  id: string;
  name?: string | null;
  color?: string | null;
  prefix?: string | null;
  suffix?: string | null;
  value_prefix?: string | null;
  value_suffix?: string | null;
}

export interface ChartRow {
  name: string;
  [seriesId: string]: ChartValue;
}

export interface ChartData {
  rows?: ChartRow[] | null;
  series?: ChartSeries[] | null;
  [key: string]: unknown;
}

export interface ChartApiResponse {
  id?: string | number;
  chart_master_name?: string | null;
  slug?: string | null;
  chart_type?: string | null;
  data?: ChartData | null;
}

export type ChartDataTableMode = "visible" | "sr-only" | "none";

export interface BaseChartProps {
  chart?: ChartApiResponse | null;
  data?: ChartData | null;
  id?: string;
  title?: string;
  description?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  locale?: string;
  className?: string;
  height?: number;
  showLegend?: boolean;
  showDataTable?: ChartDataTableMode;
  tableCaption?: string;
  includeStructuredData?: boolean;
}

export interface NormalizedSeries {
  id: string;
  name: string;
  color: string;
  valuePrefix?: string;
  valueSuffix?: string;
}

export interface NormalizedRow {
  name: string;
  values: Record<string, number | null>;
  color?: string;
}

export interface NormalizedChartData {
  rows: NormalizedRow[];
  series: NormalizedSeries[];
  values: number[];
}
