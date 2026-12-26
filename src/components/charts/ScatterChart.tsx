import { decodeHtmlContentEntities } from "@/utils/htmlEntities";
import ChartDatasetJsonLd from "./ChartDatasetJsonLd";
import ChartDataTable from "./ChartDataTable";
import type { BaseChartProps, ChartData } from "./types";
import {
  cx,
  formatCompactValue,
  formatSeriesLabel,
  getNiceScale,
  normalizeChartData,
  parseChartNumber,
  resolveChartData,
  resolveChartId,
  resolveChartTitle,
} from "./utils";

function inferAxisLabels(title: string) {
  const conciseTitle = title.split(":", 1)[0]?.trim() || title;
  const parts = conciseTitle.split(/\s+vs\.?\s+/i);

  return parts.length === 2
    ? { x: parts[1].trim(), y: parts[0].trim() }
    : { x: "X value", y: "Y value" };
}

export default function ScatterChart({
  chart,
  data,
  id,
  title,
  description,
  ariaDescriptionId,
  xAxisLabel,
  yAxisLabel,
  valuePrefix = "",
  valueSuffix = "",
  locale = "en-US",
  className,
  height = 380,
  showLegend = true,
  showDataTable = "visible",
  tableCaption,
  includeStructuredData = true,
  showHeader = true,
}: BaseChartProps) {
  const sourceData = resolveChartData(chart, data);
  const normalized = normalizeChartData(sourceData, locale);
  const resolvedTitle = resolveChartTitle(chart, title);
  const chartId = resolveChartId(chart, resolvedTitle, id);
  const inferredAxisLabels = inferAxisLabels(resolvedTitle);
  const resolvedXAxisLabel = xAxisLabel || inferredAxisLabels.x;
  const resolvedYAxisLabel = yAxisLabel || inferredAxisLabels.y;
  const seriesById = new Map(
    normalized.series.map((series) => [series.id, series]),
  );
  const coordinatePoints = (sourceData.rows || []).flatMap((row, rowIndex) => {
    const xValue = parseChartNumber(row.x);
    const yValue = parseChartNumber(row.y);
    if (xValue === null || yValue === null) return [];

    const requestedSeriesId =
      typeof row.series_id === "string" ? row.series_id : undefined;
    const series = requestedSeriesId
      ? seriesById.get(requestedSeriesId)
      : normalized.series[0];
    if (!series) return [];

    const defaultName = `Row ${rowIndex + 1}`;
    return [
      {
        rowName:
          row.name && row.name !== defaultName
            ? row.name
            : `Point ${rowIndex + 1}`,
        series,
        xValue,
        yValue,
      },
    ];
  });
  const xSeries = normalized.series[0];
  const ySeries =
    coordinatePoints.length > 0
      ? normalized.series
      : normalized.series.length > 1
        ? normalized.series.slice(1)
        : normalized.series;
  const points =
    coordinatePoints.length > 0
      ? coordinatePoints
      : normalized.rows.flatMap((row, rowIndex) => {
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
  const semanticData: ChartData = coordinatePoints.length
    ? {
        rows: coordinatePoints.map((point) => ({
          name: `${point.series.name}: ${point.rowName}`,
          x: point.xValue,
          y: point.yValue,
        })),
        series: [
          { id: "x", name: resolvedXAxisLabel, color: "#64748b" },
          {
            id: "y",
            name: resolvedYAxisLabel,
            color: normalized.series[0]?.color || "#2563eb",
          },
        ],
      }
    : sourceData;

  if (points.length === 0) {
    return (
      <figure
        className={cx(
          "min-w-0 rounded-lg border border-[#e5e7eb] bg-white p-5",
          className,
        )}
        role="group"
        aria-label={showHeader ? undefined : resolvedTitle}
        aria-labelledby={showHeader ? `${chartId}-title` : undefined}
      >
        {showHeader ? (
          <figcaption
            id={`${chartId}-title`}
            className="text-lg font-semibold leading-7 text-[#111827]"
          >
            {resolvedTitle}
          </figcaption>
        ) : null}
        <div className="mt-4 flex h-40 items-center justify-center rounded-md bg-[#f9fafb] text-sm text-[#6b7280]">
          No chart data available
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
        "min-w-0 w-full rounded-lg border border-[#e5e7eb] bg-white p-4 shadow-sm md:p-5",
        className,
      )}
      role="group"
      aria-label={showHeader ? undefined : resolvedTitle}
      aria-labelledby={showHeader ? `${chartId}-title` : undefined}
      aria-describedby={
        ariaDescriptionId ||
        (description && showHeader ? `${chartId}-description` : undefined)
      }
    >
      {showHeader || showLegend ? (
        <figcaption className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          {showHeader ? (
            <div>
              <h3
                id={`${chartId}-title`}
                className="text-lg font-semibold leading-7 text-[#111827]"
              >
                {resolvedTitle}
              </h3>
              {description && !ariaDescriptionId ? (
                <div
                  id={`${chartId}-description`}
                  className="rich-editor-content mt-1 text-sm leading-6 text-[#6b7280]"
                  dangerouslySetInnerHTML={{
                    __html: decodeHtmlContentEntities(description),
                  }}
                />
              ) : null}
            </div>
          ) : null}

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
                  {formatSeriesLabel(item)}
                </li>
              ))}
            </ul>
          ) : null}
        </figcaption>
      ) : null}

      <div className="min-w-0 w-full overflow-x-auto">
        <svg
          className="min-w-[640px]"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby={`${chartId}-svg-title ${chartId}-svg-desc`}
        >
          <title id={`${chartId}-svg-title`}>{resolvedTitle}</title>
          <desc id={`${chartId}-svg-desc`}>
            Scatter chart with {points.length} points.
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
            {coordinatePoints.length
              ? resolvedXAxisLabel
              : xAxisLabel ||
                (normalized.series.length > 1 ? xSeries?.name : "Index")}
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
            {coordinatePoints.length
              ? resolvedYAxisLabel
              : yAxisLabel || "Value"}
          </text>
        </svg>
      </div>

      <ChartDataTable
        data={semanticData}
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
          data={semanticData}
          title={resolvedTitle}
          description={description}
          chartType="Scatter"
          valuePrefix={valuePrefix}
          valueSuffix={valueSuffix}
          xAxisLabel={resolvedXAxisLabel}
          yAxisLabel={resolvedYAxisLabel}
        />
      ) : null}
    </figure>
  );
}
