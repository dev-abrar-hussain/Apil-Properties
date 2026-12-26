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

export interface OrgChartNodeData {
  name?: string | null;
  label?: string | null;
  title?: string | null;
  color?: string | null;
  borderColor?: string | null;
  [key: string]: unknown;
}

export interface OrgChartNode {
  id: string;
  type?: string | null;
  data?: OrgChartNodeData | string | null;
  position?: {
    x?: number | null;
    y?: number | null;
  } | null;
  selected?: boolean | null;
  [key: string]: unknown;
}

export interface OrgChartEdge {
  id?: string | null;
  source?: string | null;
  target?: string | null;
  type?: string | null;
  [key: string]: unknown;
}

export interface ChartData {
  rows?: ChartRow[] | null;
  series?: ChartSeries[] | null;
  nodes?: OrgChartNode[] | null;
  edges?: OrgChartEdge[] | null;
  [key: string]: unknown;
}

export interface ChartApiResponse {
  id?: string | number;
  chart_master_name?: string | null;
  title?: string | null;
  name?: string | null;
  slug?: string | null;
  chart_type?: string | null;
  data?: ChartData | null;
  section_index?: number | null;
  section_title?: string | null;
  section_description?: string | null;
}

export interface ChartMasterApiItem {
  id?: string | number;
  chart_master_name?: string | null;
  title?: string | null;
  name?: string | null;
  slug?: string | null;
  chart_type?: string | null;
  data?: ChartData | string | null;
  section_index?: string | number | null;
  section_title?: string | null;
  section_description?: string | null;
  value_prefix?: string | null;
  value_suffix?: string | null;
  locale?: string | null;
}

export interface ChartSectionApiData {
  chart_master_data?: {
    title?: string | null;
    description?: string | null;
  } | null;
  chart_masters?: ChartMasterApiItem[] | null;
}

export interface ChartSectionApiGroup {
  title?: string | null;
  description?: string | null;
  charts?: ChartMasterApiItem[] | null;
}

export interface ChartSectionApiPayload {
  chart_master_data?:
    | ChartSectionApiData["chart_master_data"]
    | ChartSectionApiGroup[]
    | null;
  chart_masters?: ChartMasterApiItem[] | null;
  chart_master?: any;
  charts?: ChartMasterApiItem[] | null;
  slugs?: ChartMasterApiItem[] | null;
  title?: string | null;
  description?: string | null;
}

export type SupportedChartType =
  | "bar"
  | "line"
  | "area"
  | "pie"
  | "radar"
  | "scatter"
  | "composed"
  | "flow"
  | "org";

export type ChartDataTableMode = "visible" | "sr-only" | "none";

export interface BaseChartProps {
  chart?: ChartApiResponse | null;
  data?: ChartData | null;
  id?: string;
  title?: string;
  description?: string;
  ariaDescriptionId?: string;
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
  showHeader?: boolean;
}

export interface NormalizedSeries {
  id: string;
  name: string;
  color: string;
  valuePrefix: string;
  valueSuffix: string;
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
