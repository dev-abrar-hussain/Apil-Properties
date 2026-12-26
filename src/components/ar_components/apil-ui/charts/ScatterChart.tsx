import { decodeHtmlContentEntities } from "@/utils/htmlEntities";
import ChartDatasetJsonLd from "./ChartDatasetJsonLd";
import ChartDataTable from "./ChartDataTable";
import type { BaseChartProps } from "./types";
import {
  cx,
  formatCompactValue,
  getNiceScale,
  normalizeChartData,
  resolveChartData,
  resolveChartId,
  resolveChartTitle,
} from "./utils";

export default function ScatterChart({
  chart,
  data,
  id,
  title,
  description,
  xAxisLabel,
  yAxisLabel,
  valuePrefix = "",
  valueSuffix = "",
  locale = "ar-AE-u-nu-arab",
  className,
  height = 380,
  showLegend = true,
  showDataTable = "visible",
  tableCaption,
  includeStructuredData = true,
}: BaseChartProps) {
  const sourceData = resolveChartData(chart, data);
  const normalized = normalizeChartData(sourceData);
  const resolvedTitle = resolveChartTitle(chart, title);
  const chartId = resolveChartId(chart, resolvedTitle, id);
  const xSeries = normalized.series[0];
  const ySeries =
    normalized.series.length > 1
      ? normalized.series.slice(1)
      : normalized.series;
  const points = normalized.rows.flatMap((row, rowIndex) => {
    const xValue =
      normalized.series.length > 1 && xSeries
        ? row.values[xSeries.id]
        : rowIndex + 1;

    if (xValue === null) return [];

    return ySeries
      .map((series) => {
        const yValue = row.values[series.id];
        return yValue === null
          ? null
          : { rowName: row.name, series, xValue, yValue };
      })
      .filter(
        (
          point,
        ): point is {
          rowName: string;
          series: (typeof ySeries)[number];
          xValue: number;
          yValue: number;
        } => point !== null,
      );
  });

  if (points.length === 0) {
    return (
      <figure
        className={cx(
          "rounded-lg border border-[#e5e7eb] bg-white p-5",
          className,
        )}
      >
        <figcaption className="text-lg font-semibold leading-7 text-[#111827]">
          {resolvedTitle}
        </figcaption>
        <div className="mt-4 flex h-40 items-center justify-center rounded-md bg-[#f9fafb] text-sm text-[#6b7280]">
          لا توجد بيانات متاحة للمخطط
        </div>
      </figure>
    );
  }

  const width = 720;
  const margin = { top: 34, right: 28, bottom: 78, left: 78 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const xScale = getNiceScale(points.map((point) => point.xValue));
  const yScale = getNiceScale(points.map((point) => point.yValue));
  const xRange = Math.max(1, xScale.max - xScale.min);
  const yRange = Math.max(1, yScale.max - yScale.min);
  const xOf = (value: number) =>
    margin.left + ((value - xScale.min) / xRange) * chartWidth;
  const yOf = (value: number) =>
    margin.top + chartHeight - ((value - yScale.min) / yRange) * chartHeight;

  return (
    <figure
      className={cx(
        "w-full rounded-lg border border-[#e5e7eb] bg-white p-4 shadow-sm md:p-5",
        className,
      )}
      role="group"
      aria-labelledby={`${chartId}-title`}
      aria-describedby={description ? `${chartId}-description` : undefined}
    >
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <figcaption
            id={`${chartId}-title`}
            className="text-lg font-semibold leading-7 text-[#111827]"
          >
            {resolvedTitle}
          </figcaption>
          {description ? (
            <div
              id={`${chartId}-description`}
              className="rich-editor-content mt-1 text-sm leading-6 text-[#6b7280]"
              dangerouslySetInnerHTML={{
                __html: decodeHtmlContentEntities(description),
              }}
            />
          ) : null}
        </div>

        {showLegend ? (
          <ul
            className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-[#4b5563]"
            aria-label={`${resolvedTitle} legend`}
          >
            {ySeries.map((item) => (
              <li key={item.id} className="inline-flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          className="min-w-[640px]"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby={`${chartId}-svg-title ${chartId}-svg-desc`}
        >
          <title id={`${chartId}-svg-title`}>{resolvedTitle}</title>
          <desc id={`${chartId}-svg-desc`}>
            مخطط مبعثر يحتوي على {points.length} نقاط.
          </desc>
          <rect
            x="0"
            y="0"
            width={width}
            height={height}
            rx="8"
            fill="#ffffff"
          />

          {yScale.ticks.map((tick) => {
            const y = yOf(tick);
            return (
              <g key={tick}>
                <line
                  x1={margin.left}
                  y1={y}
                  x2={width - margin.right}
                  y2={y}
                  stroke="#eef2f7"
                  strokeWidth="1"
                />
                <text
                  x={margin.left - 12}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fontWeight="500"
                  fill="#6b7280"
                >
                  {formatCompactValue(tick, locale, valuePrefix, valueSuffix)}
                </text>
              </g>
            );
          })}

          {xScale.ticks.map((tick) => {
            const x = xOf(tick);
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={margin.top}
                  x2={x}
                  y2={margin.top + chartHeight}
                  stroke="#f8fafc"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={height - 42}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill="#4b5563"
                >
                  {formatCompactValue(tick, locale)}
                </text>
              </g>
            );
          })}

          <line
            x1={margin.left}
            y1={margin.top + chartHeight}
            x2={width - margin.right}
            y2={margin.top + chartHeight}
            stroke="#d1d5db"
            strokeWidth="1.2"
          />
          <line
            x1={margin.left}
            y1={margin.top}
            x2={margin.left}
            y2={margin.top + chartHeight}
            stroke="#d1d5db"
          />

          {points.map((point, index) => (
            <g key={`${point.rowName}-${point.series.id}-${index}`}>
              <circle
                cx={xOf(point.xValue)}
                cy={yOf(point.yValue)}
                r="6"
                fill={point.series.color}
                opacity="0.9"
              />
              <circle
                cx={xOf(point.xValue)}
                cy={yOf(point.yValue)}
                r="10"
                fill={point.series.color}
                opacity="0.12"
              />
            </g>
          ))}

          <text
            x={margin.left + chartWidth / 2}
            y={height - 12}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="#4b5563"
          >
            {xAxisLabel ||
              (normalized.series.length > 1 ? xSeries?.name : "الفهرس")}
          </text>
          <text
            x="20"
            y={margin.top + chartHeight / 2}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="#4b5563"
            transform={`rotate(-90 20 ${margin.top + chartHeight / 2})`}
          >
            {yAxisLabel || "القيمة"}
          </text>
        </svg>
      </div>

      <ChartDataTable
        data={sourceData}
        title={resolvedTitle}
        caption={tableCaption}
        mode={showDataTable}
        valuePrefix={valuePrefix}
        valueSuffix={valueSuffix}
        locale={locale}
      />
      {includeStructuredData ? (
        <ChartDatasetJsonLd
          id={`${chartId}-dataset-jsonld`}
          chart={chart}
          data={sourceData}
          title={resolvedTitle}
          description={description}
          chartType="Scatter"
          valuePrefix={valuePrefix}
          valueSuffix={valueSuffix}
          xAxisLabel={
            xAxisLabel ||
            (normalized.series.length > 1 ? xSeries?.name : "Ø§Ù„ÙÙ‡Ø±Ø³")
          }
          yAxisLabel={yAxisLabel || "Ø§Ù„Ù‚ÙŠÙ…Ø©"}
        />
      ) : null}
    </figure>
  );
}
