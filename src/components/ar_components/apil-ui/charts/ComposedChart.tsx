import { decodeHtmlContentEntities } from "@/utils/htmlEntities";
import ChartDatasetJsonLd from "./ChartDatasetJsonLd";
import ChartDataTable from "./ChartDataTable";
import type { BaseChartProps } from "./types";
import {
  cx,
  estimateLabelStep,
  formatCompactValue,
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
  const { min, max, ticks } = getNiceScale(normalized.values);
  const yRange = Math.max(1, max - min);
  const baselineY =
    margin.top + chartHeight - ((0 - min) / yRange) * chartHeight;
  const rowBand = chartWidth / normalized.rows.length;
  const barWidth = Math.max(12, Math.min(46, rowBand * 0.44));
  const labelStep = estimateLabelStep(normalized.rows.length);
  const xCenterOf = (index: number) =>
    margin.left + index * rowBand + rowBand / 2;
  const yOf = (value: number) =>
    margin.top + chartHeight - ((value - min) / yRange) * chartHeight;

  const lines = lineSeries.map((series) => {
    const points = normalized.rows
      .map((row, rowIndex) => {
        const value = row.values[series.id];
        return value === null
          ? null
          : { x: xCenterOf(rowIndex), y: yOf(value), value, rowName: row.name };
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
            مخطط مركب يحتوي على أعمدة وسلاسل خطية.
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
                <circle
                  key={`${series.id}-${point.rowName}-${point.x}`}
                  cx={point.x}
                  cy={point.y}
                  r="5"
                  fill="#ffffff"
                  stroke={series.color}
                  strokeWidth="2.5"
                />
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
