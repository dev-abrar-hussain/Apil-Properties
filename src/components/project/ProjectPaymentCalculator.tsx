"use client";

import { useMemo, useState } from "react";
import type { IProperty } from "@/types/property";
import { formatArabicNumber, formatArabicPrice } from "@/utils/arabicFormat";
import EnglishButtonCta from "@/en_components/inquiry/popups/ButtonCta";
import ArabicButtonCta from "@/ar_components/inquiry/popups/ButtonCta";
import {
  calculateProjectPaymentSchedule,
  hasProjectMilestoneData,
  type ProjectMilestone,
} from "@/utils/projectPaymentPlan";

interface ProjectPaymentCalculatorProps {
  milestones?: ProjectMilestone[] | null;
  properties: IProperty[];
  locale?: "en" | "ar";
  projectName?: string;
}

function normalizeDigits(value: string) {
  return value
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
}

function getBedroomNumber(value?: string | null) {
  const match = normalizeDigits(String(value || "")).match(/\d+/);
  return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER;
}

function getUnitLabel(property: IProperty, locale: "en" | "ar") {
  const bedroom = String(property.bedroom || "").trim();
  const category = String(property.category || "").trim();

  if (!bedroom && !category) return property.name;

  if (locale === "ar") {
    if (/studio|استوديو/i.test(bedroom)) {
      return category ? `استوديو • ${category}` : "استوديو";
    }

    const formattedBedroom = bedroom
      ? formatArabicNumber(normalizeDigits(bedroom))
      : "";
    return [formattedBedroom ? `${formattedBedroom} غرف نوم` : "", category]
      .filter(Boolean)
      .join(" • ");
  }

  if (/studio/i.test(bedroom)) {
    return category ? `Studio ${category}` : "Studio";
  }

  return [bedroom ? `${bedroom} Bedroom` : "", category]
    .filter(Boolean)
    .join(" ");
}

function formatPrice(amount: number, locale: "en" | "ar") {
  if (locale === "ar") return formatArabicPrice(amount);

  return `AED ${new Intl.NumberFormat("en-AE", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount))}`;
}

export default function ProjectPaymentCalculator({
  milestones,
  properties,
  locale = "en",
  projectName = "Project",
}: ProjectPaymentCalculatorProps) {
  const isArabic = locale === "ar";
  const CalculatorCta = isArabic ? ArabicButtonCta : EnglishButtonCta;
  const units = useMemo(
    () =>
      properties
        .filter((property) => Number(property.price) > 0)
        .map((property) => ({
          key: String(property.id || property.slug),
          label: getUnitLabel(property, locale),
          price: Number(property.price),
          bedroomOrder: getBedroomNumber(property.bedroom),
        }))
        .sort(
          (first, second) =>
            first.bedroomOrder - second.bedroomOrder ||
            first.price - second.price,
        ),
    [locale, properties],
  );
  const [selectedKey, setSelectedKey] = useState(() => units[0]?.key || "");
  const selectedUnit =
    units.find((unit) => unit.key === selectedKey) || units[0];
  const normalizedMilestones = useMemo(
    () =>
      Array.isArray(milestones)
        ? milestones.filter(hasProjectMilestoneData)
        : [],
    [milestones],
  );

  const calculation = useMemo(
    () =>
      calculateProjectPaymentSchedule(
        normalizedMilestones,
        selectedUnit?.price || 0,
      ),
    [normalizedMilestones, selectedUnit?.price],
  );

  if (!normalizedMilestones.length) return null;

  const { rows, hasHandover, beforeHandover, dueAtHandover, totalCost } =
    calculation;

  return (
    <div
      className="mt-8 overflow-hidden rounded-2xl border border-[#DDE3EB] border-s-2 border-s-primary bg-white shadow-[0_10px_32px_rgba(17,53,100,0.09)]"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="p-5 md:p-7">
        <h3 className="text-2xl font-extrabold text-[#17233A] md:text-3xl">
          {isArabic ? "حاسبة خطة الدفع" : "Payment calculator"}
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#647084] md:text-base">
          {isArabic
            ? "اختر وحدة لعرض جدول الأقساط الكامل، بما في ذلك الرسوم الحكومية ورسوم الحجز."
            : "Pick a unit to see the full installment schedule, including government and booking fees."}
        </p>

        {!units.length ? (
          <div className="mt-6 rounded-xl border border-[#E3E7ED] bg-[#F8F9FB] px-4 py-5 text-sm text-[#5D6675]">
            {isArabic
              ? "أسعار وحدات هذا المشروع متاحة عند الطلب، لذلك لا يمكن حساب جدول الدفع حالياً."
              : "This project's unit prices are available on request, so the payment schedule cannot be calculated yet."}
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {units.map((unit) => {
                const isSelected = unit.key === selectedUnit?.key;

                return (
                  <button
                    key={unit.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedKey(unit.key)}
                    className={`rounded-xl border px-4 py-4 text-start transition focus:outline-none focus:ring-2 focus:ring-primary/35 ${
                      isSelected
                        ? "border-primary bg-primary/[0.04] shadow-[0_4px_14px_rgba(202,166,67,0.16)]"
                        : "border-[#DFE4EA] bg-white hover:border-primary/70 hover:shadow-sm"
                    }`}
                  >
                    <span className="block text-sm font-bold text-[#1C273A]">
                      {unit.label}
                    </span>
                    <span className="mt-1 block text-base font-extrabold text-primary">
                      {formatPrice(unit.price, locale)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 overflow-x-auto rounded-xl border border-[#E4E8ED]">
              <table className="w-full min-w-[620px] border-collapse text-sm md:text-base">
                <thead className="bg-[#F6F7F9] text-xs font-bold uppercase tracking-[0.08em] text-[#667085]">
                  <tr>
                    <th className="px-4 py-4 text-start md:px-5">
                      {isArabic ? "المرحلة" : "Milestone"}
                    </th>
                    <th className="px-4 py-4 text-center md:px-5">%</th>
                    <th className="px-4 py-4 text-end md:px-5">
                      {isArabic ? "المبلغ" : "Amount"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.key}
                      className={`border-t border-[#E7EAEF] ${row.isFee ? "bg-[#FAFBFC] text-[#687184]" : "text-[#253047]"}`}
                    >
                      <td className="px-4 py-4 text-start font-medium md:px-5">
                        {row.label ||
                          (isArabic ? "مرحلة الدفع" : "Payment milestone")}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-center text-[#6A7383] md:px-5">
                        {row.percentage > 0
                          ? isArabic
                            ? `${formatArabicNumber(row.percentage)}٪`
                            : `${row.percentage}%`
                          : "—"}
                        {row.fixedAmount > 0 ? (
                          <span className="mt-0.5 block text-[11px]">
                            {isArabic
                              ? `+ ${formatPrice(row.fixedAmount, locale)} مبلغ ثابت`
                              : `+ ${formatPrice(row.fixedAmount, locale)} fixed`}
                          </span>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-end font-bold text-[#17233A] md:px-5">
                        {formatPrice(row.amount, locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              className={`mt-5 grid gap-3 ${hasHandover ? "sm:grid-cols-3" : "sm:grid-cols-1"}`}
            >
              {hasHandover ? (
                <>
                  <div className="rounded-xl border border-[#E2E6EC] bg-[#FAFBFC] p-4">
                    <span className="block text-xs leading-5 text-[#697386]">
                      {isArabic
                        ? "الإجمالي قبل التسليم (شاملاً الرسوم)"
                        : "Total before handover (incl. fees)"}
                    </span>
                    <strong className="mt-1 block text-base text-[#17233A] md:text-lg">
                      {formatPrice(beforeHandover, locale)}
                    </strong>
                  </div>
                  <div className="rounded-xl border border-[#E2E6EC] bg-[#FAFBFC] p-4">
                    <span className="block text-xs leading-5 text-[#697386]">
                      {isArabic ? "المستحق عند التسليم" : "Due at handover"}
                    </span>
                    <strong className="mt-1 block text-base text-[#17233A] md:text-lg">
                      {formatPrice(dueAtHandover, locale)}
                    </strong>
                  </div>
                </>
              ) : null}
              <div className="rounded-xl border border-primary/35 bg-primary/[0.05] p-4">
                <span className="block text-xs leading-5 text-[#697386]">
                  {isArabic
                    ? "التكلفة الإجمالية (شاملة الرسوم)"
                    : "Total cost (incl. fees)"}
                </span>
                <strong className="mt-1 block text-base text-[#17233A] md:text-lg">
                  {formatPrice(totalCost, locale)}
                </strong>
              </div>
            </div>

            <CalculatorCta
              btn_text={
                isArabic ? "أرسل لي جدول الدفع" : "Send me this schedule"
              }
              btn_class="mt-4 flex w-full items-center justify-center rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
              form_title={
                isArabic
                  ? "احصل على جدول الدفع الكامل لهذا المشروع"
                  : "Get the complete payment schedule for this project"
              }
              source={`Project Detail - ${projectName} - Payment Calculator`}
            />

            <p className="mt-4 text-xs leading-5 text-[#7A8392]">
              {isArabic
                ? "هذا جدول تقديري يستند إلى خطة الدفع الحالية والأسعار المنشورة من المطور، وقد تتغير العروض في أي وقت."
                : "This indicative schedule is based on the developer's current payment plan and published prices; offers may change at any time."}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
