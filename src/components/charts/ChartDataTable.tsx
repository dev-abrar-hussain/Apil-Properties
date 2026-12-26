import type { ChartData, ChartDataTableMode } from "./types";
import { cx, formatFullValue, normalizeChartData } from "./utils";

interface ChartDataTableProps {
  data?: ChartData | null;
  title: string;
  caption?: string;
  mode?: ChartDataTableMode;
  valuePrefix?: string;
  valueSuffix?: string;
  locale?: string;
}

export default function ChartDataTable({
  data,
  title,
  caption,
  mode = "visible",
  valuePrefix = "",
  valueSuffix = "",
  locale = "en-US",
}: ChartDataTableProps) {
  if (mode === "none") return null;

  const normalized = normalizeChartData(data, locale);

  if (normalized.rows.length === 0 || normalized.series.length === 0)
    return null;

  return (
    <div
      className={cx(
        mode === "sr-only"
          ? "sr-only"
          : "mt-5 max-w-full overflow-x-auto rounded-lg border border-[#e5e7eb] bg-white",
      )}
    >
      <table
        className={
          mode === "sr-only"
            ? ""
            : "min-w-full border-collapse text-left text-sm"
        }
      >
        <caption
          className={
            mode === "sr-only"
              ? ""
              : "px-4 py-3 text-left text-sm font-semibold text-[#111827]"
          }
        >
          {caption || `${title} data table`}
        </caption>
        <thead className={mode === "sr-only" ? "" : "bg-[#f9fafb]"}>
          <tr>
            <th
              className={
                mode === "sr-only"
                  ? ""
                  : "border-t border-[#e5e7eb] px-4 py-3 font-semibold text-[#374151]"
              }
              scope="col"
            >
              Name
            </th>
            {normalized.series.map((item) => (
              <th
                key={item.id}
                className={
                  mode === "sr-only"
                    ? ""
                    : "border-t border-[#e5e7eb] px-4 py-3 font-semibold text-[#374151]"
                }
                scope="col"
              >
                {item.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {normalized.rows.map((row, rowIndex) => (
            <tr
              key={`${row.name}-${rowIndex}`}
              className={mode === "sr-only" ? "" : "border-t border-[#e5e7eb]"}
            >
              <th
                className={
                  mode === "sr-only"
                    ? ""
                    : "px-4 py-3 font-medium text-[#111827]"
                }
                scope="row"
              >
                {row.name}
              </th>
              {normalized.series.map((item) => {
                const value = row.values[item.id];
                const prefix = item.valuePrefix || valuePrefix;
                const suffix = item.valueSuffix || valueSuffix;

                return (
                  <td
                    key={item.id}
                    className={
                      mode === "sr-only" ? "" : "px-4 py-3 text-[#4b5563]"
                    }
                  >
                    {value === null
                      ? "N/A"
                      : formatFullValue(value, locale, prefix, suffix)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
