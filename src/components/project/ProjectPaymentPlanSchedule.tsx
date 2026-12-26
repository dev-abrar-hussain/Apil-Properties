import { formatArabicNumber } from "@/utils/arabicFormat";
import {
  hasPaymentPlanItemData,
  parsePaymentNumber,
  type ProjectPaymentPlanData,
} from "@/utils/projectPaymentPlan";

interface ProjectPaymentPlanScheduleProps {
  plan?: ProjectPaymentPlanData | null;
  cardPlan?: ProjectPaymentPlanData | null;
  locale?: "en" | "ar";
}

export default function ProjectPaymentPlanSchedule({
  plan,
  cardPlan,
  locale = "en",
}: ProjectPaymentPlanScheduleProps) {
  const scheduleItems = Array.isArray(plan?.items)
    ? plan.items.filter(hasPaymentPlanItemData)
    : [];
  const cardItems = Array.isArray(cardPlan?.items)
    ? cardPlan.items.filter(hasPaymentPlanItemData)
    : [];
  const additionalLines = Array.isArray(plan?.additional_lines)
    ? plan.additional_lines.filter(Boolean)
    : [];
  const isArabic = locale === "ar";

  if (!scheduleItems.length && !cardItems.length && !plan?.description) {
    return null;
  }

  return (
    <div className="space-y-8" dir={isArabic ? "rtl" : "ltr"}>
      {plan?.description ? (
        <div
          className="rich-editor-content max-w-4xl text-sm leading-7 text-gray-600 md:text-base"
          dangerouslySetInnerHTML={{ __html: plan.description }}
        />
      ) : null}

      {cardItems.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
          {cardItems.map((item, index) => {
            const percentage = parsePaymentNumber(item.percentage);
            const hasPercentage =
              item.percentage !== null &&
              item.percentage !== undefined &&
              String(item.percentage).trim() !== "";
            const title = String(item.title || "").trim();
            const subtitle = String(item.subtitle || "").trim();

            return (
              <article
                key={`card-${title}-${subtitle}-${index}`}
                className="relative min-h-[175px] rounded-2xl border border-primary/35 bg-gradient-to-br from-white to-[#FCFBF7] p-5 shadow-[0_6px_20px_rgba(17,53,100,0.07)] md:p-6"
              >
                <span className="absolute end-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {isArabic ? formatArabicNumber(index + 1) : index + 1}
                </span>

                {hasPercentage ? (
                  <p className="pe-12 text-3xl font-extrabold text-primary md:text-4xl">
                    {isArabic
                      ? `${formatArabicNumber(percentage)}٪`
                      : `${percentage}%`}
                  </p>
                ) : null}
                {title ? (
                  <h4 className="mt-5 pe-10 text-base font-bold text-[#17233A] md:text-lg">
                    {title}
                  </h4>
                ) : null}
                {subtitle ? (
                  <p className="mt-2 text-sm leading-6 text-[#687184]">
                    {subtitle}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}

      {scheduleItems.length ? (
        <div className="overflow-hidden rounded-2xl border border-[#E2E6EC] bg-white shadow-[0_8px_28px_rgba(17,53,100,0.08)]">
          <div className="p-5 md:p-7">
            <p className="text-lg font-bold text-[#17233A] md:text-xl">
              {isArabic
                ? "الجدول الكامل من المطور"
                : "Full schedule from the developer"}
            </p>

            <div className="mt-4 overflow-x-auto rounded-xl border border-[#E6E9EE]">
              <table className="w-full min-w-[520px] border-collapse text-sm md:text-base">
                <thead className="bg-[#F7F8FA] text-xs font-bold uppercase tracking-[0.08em] text-[#5D6675]">
                  <tr>
                    <th className="px-4 py-4 text-start md:px-5">
                      {isArabic ? "المرحلة" : "Milestone"}
                    </th>
                    <th className="px-4 py-4 text-end md:px-5">
                      {isArabic ? "الدفعة" : "Payment"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {scheduleItems.map((item, index) => {
                    const percentage = parsePaymentNumber(item.percentage);
                    const hasPercentage =
                      item.percentage !== null &&
                      item.percentage !== undefined &&
                      String(item.percentage).trim() !== "";
                    const title = String(item.title || "").trim();
                    const subtitle = String(item.subtitle || "").trim();

                    return (
                      <tr
                        key={`row-${title}-${subtitle}-${index}`}
                        className="border-t border-[#E8EBEF] text-[#273247]"
                      >
                        <td className="px-4 py-4 text-start md:px-5">
                          {title ? (
                            <span className="block font-semibold text-[#17233A]">
                              {title}
                            </span>
                          ) : null}
                          {subtitle ? (
                            <span className="mt-0.5 block text-xs leading-5 text-[#6B7483] md:text-sm">
                              {subtitle}
                            </span>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-end font-bold text-[#17233A] md:px-5">
                          {hasPercentage
                            ? isArabic
                              ? `${formatArabicNumber(percentage)}٪`
                              : `${percentage}%`
                            : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {additionalLines.length ? (
              <div className="mt-5 rounded-xl border-s-4 border-primary bg-[#F8F9FB] px-4 py-3 text-sm leading-6 text-[#4E5868]">
                {additionalLines.map((line, index) => (
                  <p key={`${line}-${index}`}>{line}</p>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
