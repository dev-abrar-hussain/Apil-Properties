import { decodeHtmlContentEntities } from "@/utils/htmlEntities";
import ChartDatasetJsonLd from "./ChartDatasetJsonLd";
import ChartDataTable from "./ChartDataTable";
import type { BaseChartProps } from "./types";
import {
  cx,
  estimateLabelStep,
  formatCompactValue,
  formatSeriesLabel,
  getNiceScale,
  normalizeChartData,
  resolveChartData,
  resolveChartId,
  resolveChartTitle,
} from "./utils";

export default function LineChart({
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

  if (
    normalized.rows.length === 0 ||
    normalized.series.length === 0 ||
    normalized.values.length === 0
  ) {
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
  const { min, max, ticks } = getNiceScale(normalized.values);
  const yRange = Math.max(1, max - min);
  const labelStep = estimateLabelStep(normalized.rows.length);

  const xOf = (index: number) => {
    if (normalized.rows.length === 1) return margin.left + chartWidth / 2;

    return margin.left + (index / (normalized.rows.length - 1)) * chartWidth;
  };

  const yOf = (value: number) =>
    margin.top + chartHeight - ((value - min) / yRange) * chartHeight;

  const lineSegments = normalized.series.map((series) => {
    const points = normalized.rows
      .map((row, rowIndex) => {
        const value = row.values[series.id];
        return value === null
          ? null
          : { x: xOf(rowIndex), y: yOf(value), value, rowName: row.name };
      })
      .filter(
        (
          point,
        ): point is { x: number; y: number; value: number; rowName: string } =>
          point !== null,
      );

    const path = points
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
      )
      .join(" ");

    return { series, points, path };
  });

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
              {normalized.series.map((item) => (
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
            Line chart with {normalized.rows.length} categories and{" "}
            {normalized.series.length} series.
          </desc>

          <rect
            x="0"
            y="0"
            width={width}
            height={height}
            rx="8"
            fill="#ffffff"
          />

          {ticks.map((tick) => {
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

          {yAxisLabel ? (
            <text
              x="20"
              y={margin.top + chartHeight / 2}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#4b5563"
              transform={`rotate(-90 20 ${margin.top + chartHeight / 2})`}
            >
              {yAxisLabel}
            </text>
          ) : null}

          {xAxisLabel ? (
            <text
              x={margin.left + chartWidth / 2}
              y={height - 12}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#4b5563"
            >
              {xAxisLabel}
            </text>
          ) : null}

          {normalized.rows.map((row, rowIndex) => {
            const x = xOf(rowIndex);

            return (
              <g key={`${row.name}-${rowIndex}`}>
                <line
                  x1={x}
                  y1={margin.top}
                  x2={x}
                  y2={margin.top + chartHeight}
                  stroke="#f8fafc"
                  strokeWidth="1"
                />
                {rowIndex % labelStep === 0 ||
                rowIndex === normalized.rows.length - 1 ? (
                  <text
                    x={x}
                    y={height - 42}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="600"
                    fill="#4b5563"
                  >
                    {row.name}
                  </text>
                ) : null}
              </g>
            );
          })}

          {lineSegments.map(({ series, points, path }) => (
            <g key={series.id}>
              {points.length > 1 ? (
                <path
                  d={path}
                  fill="none"
                  stroke={series.color}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
              {points.map((point) => (
                <g key={`${series.id}-${point.rowName}-${point.x}`}>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="5"
                    fill="#ffffff"
                    stroke={series.color}
                    strokeWidth="3"
                  />
                  {points.length <= 8 ? (
                    <text
                      x={point.x}
                      y={point.y - 12}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="#374151"
                    >
                      {formatCompactValue(
                        point.value,
                        locale,
                        "",
                        series.valueSuffix || valueSuffix,
                      )}
                    </text>
                  ) : null}
                </g>
              ))}
            </g>
          ))}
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
          chartType="Line"
          valuePrefix={valuePrefix}
          valueSuffix={valueSuffix}
        />
      ) : null}
    </figure>
  );
}
