import { decodeHtmlContentEntities } from "@/utils/htmlEntities";
import ChartDatasetJsonLd from "./ChartDatasetJsonLd";
import ChartDataTable from "./ChartDataTable";
import type { BaseChartProps } from "./types";
import {
  cx,
  formatCompactValue,
  formatSeriesLabel,
  normalizeChartData,
  resolveChartData,
  resolveChartId,
  resolveChartTitle,
} from "./utils";

function pointOnCircle(cx: number, cy: number, radius: number, angle: number) {
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

export default function RadarChart({
  chart,
  data,
  id,
  title,
  description,
  ariaDescriptionId,
  valuePrefix = "",
  valueSuffix = "",
  locale = "en-US",
  className,
  height = 420,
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
    normalized.rows.length < 3 ||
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
          Radar chart needs at least 3 categories
        </div>
      </figure>
    );
  }

  const width = 720;
  const centerX = width / 2;
  const centerY = height / 2 + 18;
  const radius = Math.min(142, height / 2 - 64);
  const maxValue = Math.max(...normalized.values, 1);
  const rings = [0.25, 0.5, 0.75, 1];
  const angleFor = (index: number) =>
    -Math.PI / 2 + (index / normalized.rows.length) * Math.PI * 2;

  const polygonFor = (seriesId: string, scale = 1) =>
    normalized.rows
      .map((row, index) => {
        const value = Math.max(0, row.values[seriesId] ?? 0);
        const ratio = (value / maxValue) * scale;
        const point = pointOnCircle(
          centerX,
          centerY,
          radius * ratio,
          angleFor(index),
        );

        return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
      })
      .join(" ");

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
                    className="h-2.5 w-2.5 rounded-sm"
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
            Radar chart with {normalized.rows.length} axes.
          </desc>
          <rect
            x="0"
            y="0"
            width={width}
            height={height}
            rx="8"
            fill="#ffffff"
          />

          {rings.map((ring) => (
            <polygon
              key={ring}
              points={normalized.rows
                .map((_, index) => {
                  const point = pointOnCircle(
                    centerX,
                    centerY,
                    radius * ring,
                    angleFor(index),
                  );
                  return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          ))}

          {normalized.rows.map((row, index) => {
            const angle = angleFor(index);
            const end = pointOnCircle(centerX, centerY, radius, angle);
            const label = pointOnCircle(centerX, centerY, radius + 30, angle);
            const anchor =
              Math.abs(Math.cos(angle)) < 0.25
                ? "middle"
                : Math.cos(angle) > 0
                  ? "start"
                  : "end";

            return (
              <g key={`${row.name}-${index}`}>
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={end.x}
                  y2={end.y}
                  stroke="#eef2f7"
                  strokeWidth="1"
                />
                <text
                  x={label.x}
                  y={label.y + 4}
                  textAnchor={anchor}
                  fontSize="12"
                  fontWeight="600"
                  fill="#4b5563"
                >
                  {row.name}
                </text>
              </g>
            );
          })}

          {rings.map((ring) => (
            <text
              key={`${ring}-value`}
              x={centerX + 8}
              y={centerY - radius * ring + 4}
              fontSize="11"
              fontWeight="600"
              fill="#9ca3af"
            >
              {formatCompactValue(
                maxValue * ring,
                locale,
                valuePrefix,
                valueSuffix,
              )}
            </text>
          ))}

          {normalized.series.map((series) => (
            <g key={series.id}>
              <polygon
                points={polygonFor(series.id)}
                fill={series.color}
                opacity="0.13"
                stroke={series.color}
                strokeWidth="2.5"
              />
              {normalized.rows.map((row, index) => {
                const value = Math.max(0, row.values[series.id] ?? 0);
                const point = pointOnCircle(
                  centerX,
                  centerY,
                  radius * (value / maxValue),
                  angleFor(index),
                );
                return (
                  <circle
                    key={`${series.id}-${row.name}-${index}`}
                    cx={point.x}
                    cy={point.y}
                    r="3.8"
                    fill="#ffffff"
                    stroke={series.color}
                    strokeWidth="2"
                  />
                );
              })}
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
          chartType="Radar"
          valuePrefix={valuePrefix}
          valueSuffix={valueSuffix}
        />
      ) : null}
    </figure>
  );
}
