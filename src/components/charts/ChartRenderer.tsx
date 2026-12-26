import AreaChart from "./AreaChart";
import BarChart from "./BarChart";
import ComposedChart from "./ComposedChart";
import FlowChart from "./FlowChart";
import LineChart from "./LineChart";
import OrgChart from "./OrgChart";
import PieChart from "./PieChart";
import RadarChart from "./RadarChart";
import ScatterChart from "./ScatterChart";
import type { ComponentType } from "react";
import { getSupportedChartType, prepareChart } from "./chartRegistry";
import type { PreparedChart } from "./chartRegistry";
import type {
  BaseChartProps,
  ChartApiResponse,
  ChartMasterApiItem,
  SupportedChartType,
} from "./types";

const CHART_COMPONENTS = {
  bar: BarChart,
  line: LineChart,
  area: AreaChart,
  pie: PieChart,
  radar: RadarChart,
  scatter: ScatterChart,
  composed: ComposedChart,
  flow: FlowChart,
  org: OrgChart,
} satisfies Record<SupportedChartType, ComponentType<BaseChartProps>>;

export interface ChartRendererProps extends Omit<
  BaseChartProps,
  "chart" | "data"
> {
  chart: unknown;
}

export function normalizeChartMaster(chart: unknown): ChartApiResponse | null {
  const result = prepareChart(chart);
  return result.ok ? result.value.chart : null;
}

export interface PreparedChartRendererProps extends Omit<
  BaseChartProps,
  "chart" | "data"
> {
  prepared: PreparedChart;
}

export function PreparedChartRenderer({
  prepared,
  ...props
}: PreparedChartRendererProps) {
  const Component = CHART_COMPONENTS[prepared.type];

  return (
    <Component
      {...props}
      chart={prepared.chart}
      valuePrefix={props.valuePrefix ?? prepared.valuePrefix}
      valueSuffix={props.valueSuffix ?? prepared.valueSuffix}
      locale={props.locale ?? prepared.locale}
    />
  );
}

export default function ChartRenderer({ chart, ...props }: ChartRendererProps) {
  const result = prepareChart(chart);
  if (result.ok === false) return null;

  return <PreparedChartRenderer {...props} prepared={result.value} />;
}

export { getSupportedChartType };
export type { ChartMasterApiItem, SupportedChartType };
