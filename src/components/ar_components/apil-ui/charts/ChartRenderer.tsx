import AreaChart from "./AreaChart";
import BarChart from "./BarChart";
import ComposedChart from "./ComposedChart";
import FlowChart from "./FlowChart";
import LineChart from "./LineChart";
import OrgChart from "./OrgChart";
import PieChart from "./PieChart";
import RadarChart from "./RadarChart";
import ScatterChart from "./ScatterChart";
import type { BaseChartProps, ChartApiResponse, ChartData } from "./types";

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

export interface ChartMasterApiItem {
  id?: string | number;
  slug?: string | null;
  name?: string | null;
  chart_master_name?: string | null;
  chart_type?: string | null;
  data?: ChartData | string | null;
  placement_index?: string | number | null;
  section_index?: string | number | null;
  sort_order?: string | number | null;
}

export interface ChartRendererProps extends Omit<
  BaseChartProps,
  "chart" | "data"
> {
  chart: ChartMasterApiItem | ChartApiResponse;
}

export function normalizeChartMaster(
  chart: ChartMasterApiItem | ChartApiResponse,
): ChartApiResponse {
  const chartName = "name" in chart ? chart.name : undefined;

  return {
    id: chart.id,
    slug: chart.slug,
    chart_type: chart.chart_type,
    chart_master_name: chart.chart_master_name || chartName || chart.slug,
    data:
      typeof chart.data === "string"
        ? (() => {
            try {
              return JSON.parse(chart.data);
            } catch {
              return null;
            }
          })()
        : chart.data || null,
  };
}

export function getSupportedChartType(
  value?: string | null,
): SupportedChartType | null {
  const chartType = value?.toLowerCase().trim();

  if (
    chartType === "bar" ||
    chartType === "line" ||
    chartType === "area" ||
    chartType === "pie" ||
    chartType === "radar" ||
    chartType === "scatter" ||
    chartType === "composed" ||
    chartType === "flow" ||
    chartType === "flowchart" ||
    chartType === "flow_chart" ||
    chartType === "org" ||
    chartType === "org_chart" ||
    chartType === "organization_chart" ||
    chartType === "organizational_chart"
  ) {
    if (chartType === "flowchart" || chartType === "flow_chart") {
      return "flow";
    }

    if (
      chartType === "org_chart" ||
      chartType === "organization_chart" ||
      chartType === "organizational_chart"
    ) {
      return "org";
    }

    return chartType;
  }

  return null;
}

export default function ChartRenderer({ chart, ...props }: ChartRendererProps) {
  const normalizedChart = normalizeChartMaster(chart);
  const chartType = getSupportedChartType(normalizedChart.chart_type);

  if (!chartType) return null;

  switch (chartType) {
    case "bar":
      return <BarChart chart={normalizedChart} {...props} />;
    case "line":
      return <LineChart chart={normalizedChart} {...props} />;
    case "area":
      return <AreaChart chart={normalizedChart} {...props} />;
    case "pie":
      return <PieChart chart={normalizedChart} {...props} />;
    case "radar":
      return <RadarChart chart={normalizedChart} {...props} />;
    case "scatter":
      return <ScatterChart chart={normalizedChart} {...props} />;
    case "composed":
      return <ComposedChart chart={normalizedChart} {...props} />;
    case "flow":
      return <FlowChart chart={normalizedChart as any} {...(props as any)} />;
    case "org":
      return <OrgChart chart={normalizedChart as any} {...(props as any)} />;
    default:
      return null;
  }
}
