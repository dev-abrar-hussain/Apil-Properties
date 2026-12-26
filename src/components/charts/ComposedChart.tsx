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

export default function ComposedChart({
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
  const barSeries = normalized.series[0];
  const lineSeries = normalized.series.slice(1);

  if (
    !barSeries ||
    normalized.rows.length === 0 ||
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

  const primaryUnitKey = `${barSeries.valuePrefix}\u0000${barSeries.valueSuffix}`;
  const secondarySeries = lineSeries.filter(
    (series) =>
      `${series.valuePrefix}\u0000${series.valueSuffix}` !== primaryUnitKey,
  );
  const primarySeriesIds = new Set(
    normalized.series
      .filter(
        (series) =>
          `${series.valuePrefix}\u0000${series.valueSuffix}` === primaryUnitKey,
      )
      .map((series) => series.id),
  );
  const primaryValues = normalized.rows.flatMap((row) =>
    normalized.series
      .filter((series) => primarySeriesIds.has(series.id))
      .map((series) => row.values[series.id])
      .filter((value): value is number => value !== null),
  );
  const secondaryValues = normalized.rows.flatMap((row) =>
    secondarySeries
      .map((series) => row.values[series.id])
      .filter((value): value is number => value !== null),
  );
  const hasSecondaryAxis = secondarySeries.length > 0;
  const width = 720;
  const margin = {
    top: 34,
    right: hasSecondaryAxis ? 82 : 28,
    bottom: 78,
    left: 78,
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const primaryScale = getNiceScale(primaryValues);
  const secondaryScale = getNiceScale(secondaryValues);
  const primaryRange = Math.max(1, primaryScale.max - primaryScale.min);
  const secondaryRange = Math.max(1, secondaryScale.max - secondaryScale.min);
  const baselineY =
    margin.top +
    chartHeight -
    ((0 - primaryScale.min) / primaryRange) * chartHeight;
  const rowBand = chartWidth / normalized.rows.length;
  const barWidth = Math.max(12, Math.min(46, rowBand * 0.44));
  const labelStep = estimateLabelStep(normalized.rows.length);
  const xCenterOf = (index: number) =>
    margin.left + index * rowBand + rowBand / 2;
  const yOf = (value: number, useSecondaryAxis = false) => {
    const scale = useSecondaryAxis ? secondaryScale : primaryScale;
    const range = useSecondaryAxis ? secondaryRange : primaryRange;

    return (
      margin.top + chartHeight - ((value - scale.min) / range) * chartHeight
    );
  };

  const lines = lineSeries.map((series) => {
    const usesSecondaryAxis = !primarySeriesIds.has(series.id);
    const points = normalized.rows
      .map((row, rowIndex) => {
        const value = row.values[series.id];
        return value === null
          ? null
          : {
              x: xCenterOf(rowIndex),
              y: yOf(value, usesSecondaryAxis),
              value,
              rowName: row.name,
            };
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

    return { series, points, path, usesSecondaryAxis };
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
              {normalized.series.map((item, index) => (
                <li key={item.id} className="inline-flex items-center gap-2">
                  <span
                    className={
                      index === 0
                        ? "h-2.5 w-2.5 rounded-sm"
                        : "h-2.5 w-2.5 rounded-full"
                    }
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
            Composed chart with bars and line series.
          </desc>
          <rect
            x="0"
            y="0"
            width={width}
            height={height}
            rx="8"
            fill="#ffffff"
          />

          {primaryScale.ticks.map((tick) => {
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
                  {formatCompactValue(
                    tick,
                    locale,
                    barSeries.valuePrefix || valuePrefix,
                    barSeries.valueSuffix || valueSuffix,
                  )}
                </text>
              </g>
            );
          })}

          {hasSecondaryAxis
            ? secondaryScale.ticks.map((tick) => {
                const y = yOf(tick, true);
                const formatSeries = secondarySeries[0];

                return (
                  <g key={`secondary-${tick}`}>
                    <text
                      x={width - margin.right + 12}
                      y={y + 4}
                      textAnchor="start"
                      fontSize="12"
                      fontWeight="600"
                      fill="#6b7280"
                    >
                      {formatCompactValue(
                        tick,
                        locale,
                        formatSeries?.valuePrefix || "",
                        formatSeries?.valueSuffix || "",
                      )}
                    </text>
                  </g>
                );
              })
            : null}

          <line
            x1={margin.left}
            y1={baselineY}
            x2={width - margin.right}
            y2={baselineY}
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
          {hasSecondaryAxis ? (
            <line
              x1={width - margin.right}
              y1={margin.top}
              x2={width - margin.right}
              y2={margin.top + chartHeight}
              stroke="#d1d5db"
            />
          ) : null}

          {normalized.rows.map((row, rowIndex) => {
            const value = row.values[barSeries.id];
            const xCenter = xCenterOf(rowIndex);
            const x = xCenter - barWidth / 2;
            const y = value === null ? baselineY : yOf(value);
            const barY = value !== null && value >= 0 ? y : baselineY;
            const barHeight =
              value === null ? 0 : Math.max(2, Math.abs(baselineY - y));

            return (
              <g key={`${row.name}-${rowIndex}`}>
                {value !== null ? (
                  <rect
                    x={x}
                    y={barY}
                    width={barWidth}
                    height={barHeight}
                    rx="5"
                    fill={barSeries.color}
                    opacity="0.78"
                  />
                ) : null}
                {rowIndex % labelStep === 0 ||
                rowIndex === normalized.rows.length - 1 ? (
                  <text
                    x={xCenter}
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

          {lines.map(({ series, points, path }) => (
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
                    strokeWidth="2.5"
                  />
                  {points.length <= 8 ? (
                    <text
                      x={point.x}
                      y={point.y - 11}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={series.color}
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
          chartType="Composed"
          valuePrefix={valuePrefix}
          valueSuffix={valueSuffix}
        />
      ) : null}
    </figure>
  );
}
