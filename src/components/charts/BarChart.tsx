import { decodeHtmlContentEntities } from "@/utils/htmlEntities";
import ChartDatasetJsonLd from "./ChartDatasetJsonLd";
import ChartDataTable from "./ChartDataTable";
import { BaseChartProps } from "./types";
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

export default function BarChart({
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
    normalized.rows.length === 0 ||
    normalized.series.length === 0 ||
    normalized.values.length === 0
  ) {
    return (
      <figure
        className={cx(
          "min-w-0 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm",
          className,
        )}
        role="group"
        aria-label={showHeader ? undefined : resolvedTitle}
        aria-labelledby={showHeader ? `${chartId}-title` : undefined}
      >
        {showHeader ? (
          <figcaption
            id={`${chartId}-title`}
            className="text-lg font-bold text-gray-900"
          >
            {resolvedTitle}
          </figcaption>
        ) : null}
        <div className="mt-4 flex h-40 items-center justify-center rounded-xl bg-gray-50 text-sm font-medium text-gray-500">
          No chart data available
        </div>
      </figure>
    );
  }

  const svgWidth = 800;
  const svgHeight = height;
  const isSingleRowMultiSeries =
    normalized.rows.length === 1 && normalized.series.length > 1;

  const margin = {
    top: 45,
    right: 32,
    bottom: isSingleRowMultiSeries ? 85 : 75,
    left: 80,
  };
  const chartWidth = svgWidth - margin.left - margin.right;
  const chartHeight = svgHeight - margin.top - margin.bottom;

  const { min, max, ticks } = getNiceScale(normalized.values);
  const yRange = Math.max(1, max - min);
  const baselineY =
    margin.top + chartHeight - ((0 - min) / yRange) * chartHeight;

  const yOf = (value: number) =>
    margin.top + chartHeight - ((value - min) / yRange) * chartHeight;

  const totalBars = isSingleRowMultiSeries
    ? normalized.series.length
    : normalized.rows.length * normalized.series.length;

  const shouldShowValueLabels = totalBars <= 16;
  const labelStep = estimateLabelStep(normalized.rows.length);

  return (
    <figure
      className={cx(
        "min-w-0 w-full rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7",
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
        <figcaption className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {showHeader ? (
            <div>
              <h3
                id={`${chartId}-title`}
                className="text-xl font-bold leading-7 text-gray-900 md:text-2xl"
              >
                {resolvedTitle}
              </h3>
              {description && !ariaDescriptionId ? (
                <div
                  id={`${chartId}-description`}
                  className="rich-editor-content mt-1 text-sm text-gray-600"
                  dangerouslySetInnerHTML={{
                    __html: decodeHtmlContentEntities(description),
                  }}
                />
              ) : null}
            </div>
          ) : null}

          {showLegend ? (
            <ul
              className="flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-700"
              aria-label={`${resolvedTitle} legend`}
            >
              {normalized.series.map((item) => (
                <li
                  key={item.id}
                  className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-2xs"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{formatSeriesLabel(item)}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </figcaption>
      ) : null}

      <div className="min-w-0 w-full overflow-x-auto pb-2">
        <svg
          className="w-full min-w-[580px] h-auto"
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-labelledby={`${chartId}-svg-title ${chartId}-svg-desc`}
        >
          <title id={`${chartId}-svg-title`}>{resolvedTitle}</title>
          <desc id={`${chartId}-svg-desc`}>
            Bar chart with {normalized.rows.length} categories and{" "}
            {normalized.series.length} series.
          </desc>

          {/* Gridlines */}
          {ticks.map((tick) => {
            const y = yOf(tick);

            return (
              <g key={tick}>
                <line
                  x1={margin.left}
                  y1={y}
                  x2={svgWidth - margin.right}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={margin.left - 12}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fontWeight="600"
                  fill="#64748B"
                >
                  {formatCompactValue(
                    tick,
                    locale,
                    valuePrefix || (normalized.series[0]?.valuePrefix ?? ""),
                    valueSuffix || (normalized.series[0]?.valueSuffix ?? ""),
                  )}
                </text>
              </g>
            );
          })}

          {/* Baseline & Y-axis line */}
          <line
            x1={margin.left}
            y1={baselineY}
            x2={svgWidth - margin.right}
            y2={baselineY}
            stroke="#94A3B8"
            strokeWidth="1.5"
          />
          <line
            x1={margin.left}
            y1={margin.top}
            x2={margin.left}
            y2={margin.top + chartHeight}
            stroke="#CBD5E1"
            strokeWidth="1"
          />

          {yAxisLabel ? (
            <text
              x="22"
              y={margin.top + chartHeight / 2}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#475569"
              transform={`rotate(-90 22 ${margin.top + chartHeight / 2})`}
            >
              {yAxisLabel}
            </text>
          ) : null}

          {/* Render Bars */}
          {isSingleRowMultiSeries
            ? /* Single Row / Multi-Series Layout: Distribute bars evenly across chartWidth */
              (() => {
                const singleRow = normalized.rows[0];
                const numSeries = normalized.series.length;
                const slotWidth = chartWidth / numSeries;
                const barWidth = Math.max(24, Math.min(52, slotWidth * 0.58));

                return normalized.series.map((series, seriesIndex) => {
                  const value = singleRow.values[series.id];
                  if (value === null || value === undefined) return null;

                  const centerX =
                    margin.left + seriesIndex * slotWidth + slotWidth / 2;
                  const barX = centerX - barWidth / 2;
                  const y = yOf(value);
                  const barY = value >= 0 ? y : baselineY;
                  const barHeight = Math.max(3, Math.abs(baselineY - y));
                  const formattedVal = formatCompactValue(
                    value,
                    locale,
                    "",
                    series.valueSuffix || valueSuffix,
                  );

                  return (
                    <g key={series.id} className="group cursor-pointer">
                      <rect
                        x={barX}
                        y={barY}
                        width={barWidth}
                        height={barHeight}
                        rx="6"
                        ry="6"
                        fill={series.color}
                        className="transition-all duration-200 hover:opacity-90"
                      />

                      {/* Value label above bar */}
                      {shouldShowValueLabels ? (
                        <text
                          x={centerX}
                          y={value >= 0 ? barY - 9 : barY + barHeight + 16}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fill="#0F172A"
                        >
                          {formattedVal}
                        </text>
                      ) : null}

                      {/* Series / Area label below bar */}
                      <text
                        x={centerX}
                        y={svgHeight - margin.bottom + 26}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="600"
                        fill="#334155"
                      >
                        {series.name}
                      </text>
                    </g>
                  );
                });
              })()
            : /* Multi-Row Category Layout */
              normalized.rows.map((row, rowIndex) => {
                const rowBand = chartWidth / normalized.rows.length;
                const groupWidth = Math.min(rowBand * 0.78, 420);
                const barWidth = Math.max(
                  10,
                  Math.min(46, (groupWidth / normalized.series.length) * 0.85),
                );
                const groupStart =
                  margin.left + rowIndex * rowBand + (rowBand - groupWidth) / 2;
                const labelX = margin.left + rowIndex * rowBand + rowBand / 2;

                return (
                  <g key={`${row.name}-${rowIndex}`}>
                    {normalized.series.map((series, seriesIndex) => {
                      const value = row.values[series.id];
                      if (value === null || value === undefined) return null;

                      const barSpacing = groupWidth / normalized.series.length;
                      const centerX =
                        groupStart + seriesIndex * barSpacing + barSpacing / 2;
                      const x = centerX - barWidth / 2;
                      const y = yOf(value);
                      const barY = value >= 0 ? y : baselineY;
                      const barHeight = Math.max(3, Math.abs(baselineY - y));

                      return (
                        <g key={series.id} className="group cursor-pointer">
                          <rect
                            x={x}
                            y={barY}
                            width={barWidth}
                            height={barHeight}
                            rx="6"
                            ry="6"
                            fill={series.color}
                            className="transition-all duration-200 hover:opacity-90"
                          />
                          {shouldShowValueLabels ? (
                            <text
                              x={centerX}
                              y={value >= 0 ? barY - 9 : barY + barHeight + 16}
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="700"
                              fill="#0F172A"
                            >
                              {formatCompactValue(
                                value,
                                locale,
                                "",
                                series.valueSuffix || valueSuffix,
                              )}
                            </text>
                          ) : null}
                        </g>
                      );
                    })}

                    {rowIndex % labelStep === 0 ||
                    rowIndex === normalized.rows.length - 1 ? (
                      <text
                        x={labelX}
                        y={svgHeight - margin.bottom + 26}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="600"
                        fill="#334155"
                      >
                        {row.name}
                      </text>
                    ) : null}
                  </g>
                );
              })}

          {/* Bottom X Axis Title */}
          {xAxisLabel ||
          (isSingleRowMultiSeries && normalized.rows[0]?.name) ? (
            <text
              x={margin.left + chartWidth / 2}
              y={svgHeight - 16}
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="#1E293B"
            >
              {xAxisLabel || normalized.rows[0]?.name}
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
          chartType="Bar"
          valuePrefix={valuePrefix}
          valueSuffix={valueSuffix}
        />
      ) : null}
    </figure>
  );
}
