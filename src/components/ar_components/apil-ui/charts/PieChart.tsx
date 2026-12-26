import { decodeHtmlContentEntities } from "@/utils/htmlEntities";
import ChartDatasetJsonLd from "./ChartDatasetJsonLd";
import ChartDataTable from "./ChartDataTable";
import type { BaseChartProps } from "./types";
import {
  cx,
  formatCompactValue,
  normalizeChartData,
  resolveChartData,
  resolveChartId,
  resolveChartTitle,
} from "./utils";

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angle: number,
) {
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

function arcPath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
) {
  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, endAngle);
  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export default function PieChart({
  chart,
  data,
  id,
  title,
  description,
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
  const slices = normalized.rows.flatMap((row) =>
    normalized.series
      .map((series) => {
        const value = row.values[series.id];
        return value && value > 0
          ? {
              label:
                normalized.series.length === 1
                  ? row.name
                  : `${row.name} - ${series.name}`,
              value,
              color: series.color,
            }
          : null;
      })
      .filter(
        (slice): slice is { label: string; value: number; color: string } =>
          slice !== null,
      ),
  );
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);

  if (slices.length === 0 || total <= 0) {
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
  const cxPos = 250;
  const cyPos = height / 2 + 10;
  const radius = Math.min(132, height / 2 - 52);

  const renderedSlices = slices.reduce<
    Array<{
      label: string;
      value: number;
      color: string;
      start: number;
      end: number;
      mid: number;
      path: string;
      labelPoint: { x: number; y: number };
      percent: number;
    }>
  >((acc, slice) => {
    const start = acc.length > 0 ? acc[acc.length - 1].end : -Math.PI / 2;
    const angle = (slice.value / total) * Math.PI * 2;
    const end = start + angle;
    const mid = start + angle / 2;
    const labelPoint = polarToCartesian(cxPos, cyPos, radius + 28, mid);

    acc.push({
      ...slice,
      start,
      end,
      mid,
      path:
        angle >= Math.PI * 2 - 0.001
          ? ""
          : arcPath(cxPos, cyPos, radius, start, end),
      labelPoint,
      percent: (slice.value / total) * 100,
    });

    return acc;
  }, []);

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
      <div className="mb-4">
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

      <div className="w-full overflow-x-auto">
        <svg
          className="min-w-[640px]"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby={`${chartId}-svg-title ${chartId}-svg-desc`}
        >
          <title id={`${chartId}-svg-title`}>{resolvedTitle}</title>
          <desc id={`${chartId}-svg-desc`}>
            مخطط دائري يحتوي على {slices.length} شرائح.
          </desc>
          <rect
            x="0"
            y="0"
            width={width}
            height={height}
            rx="8"
            fill="#ffffff"
          />

          {renderedSlices.length === 1 ? (
            <circle
              cx={cxPos}
              cy={cyPos}
              r={radius}
              fill={renderedSlices[0].color}
            />
          ) : (
            renderedSlices.map((slice, index) => (
              <path
                key={`${slice.label}-${index}`}
                d={slice.path}
                fill={slice.color}
                stroke="#ffffff"
                strokeWidth="3"
              />
            ))
          )}

          <circle cx={cxPos} cy={cyPos} r={radius * 0.52} fill="#ffffff" />
          <text
            x={cxPos}
            y={cyPos - 4}
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="#6b7280"
          >
            الإجمالي
          </text>
          <text
            x={cxPos}
            y={cyPos + 20}
            textAnchor="middle"
            fontSize="20"
            fontWeight="700"
            fill="#111827"
          >
            {formatCompactValue(total, locale, valuePrefix, valueSuffix)}
          </text>

          {renderedSlices.map((slice, index) =>
            slice.percent >= 7 ? (
              <text
                key={`${slice.label}-label-${index}`}
                x={slice.labelPoint.x}
                y={slice.labelPoint.y}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#374151"
              >
                {formatCompactValue(
                  Math.round(slice.percent),
                  locale,
                  "",
                  "٪",
                )}
              </text>
            ) : null,
          )}

          {showLegend ? (
            <foreignObject x="430" y="42" width="260" height={height - 84}>
              <div className="flex h-full flex-col justify-center gap-3 text-xs text-[#4b5563]">
                {renderedSlices.map((slice, index) => (
                  <div
                    key={`${slice.label}-legend-${index}`}
                    className="grid grid-cols-[12px_1fr_auto] items-center gap-2"
                  >
                    <span
                      className="h-3 w-3 rounded-sm"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="truncate font-semibold">
                      {slice.label}
                    </span>
                    <span className="font-bold text-[#111827]">
                      {formatCompactValue(slice.percent, locale, "", "٪")}
                    </span>
                  </div>
                ))}
              </div>
            </foreignObject>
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
          chartType="Pie"
          valuePrefix={valuePrefix}
          valueSuffix={valueSuffix}
        />
      ) : null}
    </figure>
  );
}
