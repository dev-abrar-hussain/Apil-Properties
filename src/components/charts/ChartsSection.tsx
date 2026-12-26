import {
  decodeHtmlContentEntities,
  stripHtmlToText,
} from "@/utils/htmlEntities";
import { normalizeChartSectionApiData } from "./chartSectionData";
import { prepareChartCollectionResult } from "./chartRegistry";
import { PreparedChartRenderer } from "./ChartRenderer";
import type {
  ChartDataTableMode,
  ChartMasterApiItem,
  ChartSectionApiPayload,
} from "./types";
import { cx, humanizeChartName, slugify } from "./utils";

export interface ChartSectionContent {
  title?: string | null;
  description?: string | null;
}

export interface ChartsSectionProps {
  chartMasterData?: ChartSectionApiPayload["chart_master_data"];
  charts?: unknown;
  id?: string;
  eyebrow?: string;
  className?: string;
  placementIndex?: number | null;
  showChartHeaders?: boolean | "auto";
  showDataTable?: ChartDataTableMode;
  includeStructuredData?: boolean;
  locale?: string;
}

function normalizeHeading(value?: string | null) {
  return stripHtmlToText(value).toLocaleLowerCase().replace(/\s+/g, " ").trim();
}

export default function ChartsSection({
  chartMasterData,
  charts,
  id,
  className,
  placementIndex,
  showChartHeaders = "auto",
  showDataTable = "sr-only",
  includeStructuredData = true,
  locale,
}: ChartsSectionProps) {
  const normalizedSection = normalizeChartSectionApiData({
    chart_master_data: chartMasterData,
    chart_masters: Array.isArray(charts)
      ? (charts as ChartMasterApiItem[])
      : null,
  });
  const resolvedMasterData = normalizedSection.chart_master_data;
  const preparation = prepareChartCollectionResult(
    normalizedSection.chart_masters,
  );
  const preparedCharts =
    placementIndex === undefined
      ? preparation.charts
      : preparation.charts.filter(
          (prepared) => prepared.sectionIndex === placementIndex,
        );
  if (!preparedCharts.length) return null;

  const fallbackSectionTitle =
    stripHtmlToText(resolvedMasterData?.title) ||
    stripHtmlToText(preparedCharts[0]?.chart.section_title) ||
    stripHtmlToText(preparedCharts[0]?.chart.title) ||
    "Related Data Charts";
  const chartGroups = preparedCharts.reduce<
    Array<{
      key: string;
      title: string;
      descriptionHtml: string | null;
      charts: typeof preparedCharts;
    }>
  >((groups, prepared) => {
    const key =
      prepared.sectionIndex === null
        ? "default"
        : `section-${prepared.sectionIndex}`;
    const existingGroup = groups.find((group) => group.key === key);

    if (existingGroup) {
      existingGroup.charts.push(prepared);
      return groups;
    }

    const isFirstGroup = groups.length === 0;
    const rawGroupTitle =
      prepared.chart.section_title ||
      prepared.chart.title ||
      (isFirstGroup ? resolvedMasterData?.title : null);
    const title = stripHtmlToText(rawGroupTitle) || fallbackSectionTitle;
    const descriptionHtml =
      prepared.chart.section_description ||
      (isFirstGroup ? resolvedMasterData?.description : null) ||
      null;

    groups.push({
      key,
      title,
      descriptionHtml,
      charts: [prepared],
    });

    return groups;
  }, []);
  const firstChartKey = preparedCharts[0]?.key || fallbackSectionTitle;
  const sectionId =
    id || `chart-section-${slugify(firstChartKey) || "visualization"}`;
  const headingId = `${sectionId}-title`;

  return (
    <section
      id={sectionId}
      className={cx(
        "my-10 min-w-0 w-full max-w-none overflow-hidden rounded-[24px] border border-[#e5e7eb] bg-[#f8fafc] p-4 shadow-[0_18px_45px_rgba(13,24,60,0.08)] md:p-6",
        className,
      )}
      aria-labelledby={headingId}
      data-chart-count={preparedCharts.length}
      data-chart-rejected-count={preparation.rejected.length}
      data-chart-section-index={placementIndex ?? undefined}
    >
      <div className="min-w-0 space-y-8">
        {chartGroups.map((group, groupIndex) => {
          const groupHeadingId =
            groupIndex === 0
              ? headingId
              : `${sectionId}-${slugify(group.key)}-title`;
          const normalizedGroupTitle = normalizeHeading(group.title);
          const groupDescription = group.descriptionHtml
            ? stripHtmlToText(group.descriptionHtml)
            : undefined;
          const groupDescriptionId = group.descriptionHtml
            ? `${groupHeadingId}-description`
            : undefined;

          return (
            <div
              key={group.key}
              className={cx(
                "min-w-0",
                groupIndex > 0 && "border-t border-[#dbe3ef] pt-8",
              )}
              data-chart-group-index={groupIndex}
            >
              <header className="mb-5 w-full max-w-none">
                <h2
                  id={groupHeadingId}
                  className="text-[28px] font-black leading-[34px] text-[#0D183C] md:text-[32px] md:leading-[38px]"
                >
                  {group.title}
                </h2>
                {group.descriptionHtml ? (
                  <div
                    id={groupDescriptionId}
                    className="rich-editor-content mt-2 text-[15px] leading-[24px] text-[#4b5563] md:text-[16px] md:leading-[26px]"
                    dangerouslySetInnerHTML={{
                      __html: decodeHtmlContentEntities(group.descriptionHtml),
                    }}
                  />
                ) : null}
              </header>

              <div className="min-w-0 space-y-6">
                {group.charts.map((prepared, index) => {
                  const chartTitle = normalizeHeading(
                    prepared.chart.title ||
                      prepared.chart.name ||
                      humanizeChartName(prepared.chart.chart_master_name),
                  );
                  const shouldShowHeader =
                    showChartHeaders === "auto"
                      ? group.charts.length > 1 &&
                        chartTitle !== "" &&
                        chartTitle !== normalizedGroupTitle
                      : showChartHeaders;
                  const chartId = `${sectionId}-${slugify(prepared.key) || index + 1}`;

                  return (
                    <PreparedChartRenderer
                      key={prepared.key}
                      id={chartId}
                      prepared={prepared}
                      description={
                        shouldShowHeader ? undefined : groupDescription
                      }
                      ariaDescriptionId={groupDescriptionId}
                      showDataTable={showDataTable}
                      includeStructuredData={includeStructuredData}
                      locale={locale}
                      showHeader={shouldShowHeader}
                      className="!my-0 w-full max-w-none border-[#dbe3ef] shadow-none"
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
