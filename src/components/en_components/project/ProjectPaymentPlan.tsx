"use client";

import { useEffect, useMemo, useState } from "react";
import PaymentPlanLeadFormEn from "@/en_components/project/PaymentPlanLeadFormEn";
import PaymentPlanLeadFormAr from "@/en_components/project/PaymentPlanLeadFormAr";

interface PaymentPlanItem {
  percentage?: string;
  title?: string;
  subtitle?: string;
  image?: string | null;
  image_alt?: string | null;
}

interface ProjectPaymentPlanProps {
  downpaymentPct: number;
  duringConstructionPct: number;
  onHandoverPct: number;
  label?: string | string[];
  description?: string;
  items?: PaymentPlanItem[];
  locale?: "en" | "ar";
  projectName?: string;
}

const iconPaths = [
  "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  "M12 2v20 M17 12l-5-5-5 5 M17 12l-5 5-5-5",
  "M20 6 9 17l-5-5",
];

export default function ProjectPaymentPlan({
  downpaymentPct,
  duringConstructionPct,
  onHandoverPct,
  label,
  description,
  items,
  locale = "en",
  projectName = "Project",
}: ProjectPaymentPlanProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [openSignal, setOpenSignal] = useState<number | null>(null);
  const LeadForm = locale === "ar" ? PaymentPlanLeadFormAr : PaymentPlanLeadFormEn;

  const t = locale === "ar"
    ? {
        unlockCardCta: "احصل على خطة الدفع",
        sourcePrefix: "تفاصيل المشروع",
        sourceSuffix: "خطة الدفع",
        formTitle: "احصل على خطة الدفع التفصيلية بعد إرسال البيانات",
      }
    : {
        unlockCardCta: "Get Payment Plan",
        sourcePrefix: "Project Detail",
        sourceSuffix: "Payment Plan",
        formTitle: "Get the detailed payment plan after submitting your details",
      };

  const storageKey = useMemo(
    () => `payment-plan-unlocked:${projectName.toLowerCase().replace(/\s+/g, "-")}:${locale}`,
    [locale, projectName],
  );

  useEffect(() => {
    try {
      setIsUnlocked(localStorage.getItem(storageKey) === "1");
    } catch {
      setIsUnlocked(false);
    }
  }, [storageKey]);

  const normalizedDescription = typeof description === "string" ? description.trim() : "";
  const normalizedLabelLines = Array.isArray(label)
    ? label.map((line) => String(line).trim()).filter(Boolean)
    : typeof label === "string"
      ? [label.trim()].filter(Boolean)
      : [];

  const defaultTitles = locale === "ar"
    ? ["الدفعة الأولى", "أثناء الإنشاء", "عند التسليم"]
    : ["Downpayment", "During Construction", "On Handover"];

  const displayItems: { pct: number; title: string; subtitle: string }[] = Array.isArray(items) && items.length > 0
    ? items.map((item, idx) => ({
        pct: parseInt(String(item.percentage || "0").replace("%", "")) || (idx === 0 ? downpaymentPct : idx === 1 ? duringConstructionPct : onHandoverPct),
        title: item.title || defaultTitles[idx] || defaultTitles[0],
        subtitle: item.subtitle || "",
      }))
    : [];

  const requestUnlock = () => {
    if (isUnlocked) return;
    setOpenSignal((prev) => (prev ?? 0) + 1);
  };

  const handleUnlockSuccess = () => {
    setIsUnlocked(true);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // no-op
    }
  };

  return (
    <div className="py-6">
      <LeadForm
        btn_text="Open Payment Plan Lead Form"
        btn_class="hidden"
        source={`${t.sourcePrefix} - ${projectName} - ${t.sourceSuffix}`}
        form_title={t.formTitle}
        openSignal={openSignal}
        onSuccess={handleUnlockSuccess}
      />

      {normalizedDescription && (
        <div className="rich-editor-content text-base text-gray-600 mb-8 leading-relaxed max-w-3xl whitespace-pre-line" dangerouslySetInnerHTML={{__html: normalizedDescription}} />
      )}

      {displayItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {displayItems.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={requestUnlock}
              className={`relative text-left bg-gradient-to-br from-white to-gray-50 p-5 md:p-6 rounded-xl border-2 transition-all group w-full ${
                isUnlocked
                  ? "border-gray-200 hover:border-primary hover:shadow-xl"
                  : "border-primary/30 hover:border-primary hover:shadow-xl cursor-pointer"
              }`}
            >
              <div className="absolute top-4 right-4 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-xs font-bold text-primary">{idx + 1}</span>
              </div>
              <div className={`flex items-center gap-3 mb-3 transition ${isUnlocked ? "" : "blur-[10px] opacity-40 select-none"}`}>
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center transition-all">
                  {idx > 0 ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary group-hover:text-white transition-colors">
                      <path d={iconPaths[idx] || iconPaths[0]} />
                    </svg>
                  ) : null}
                </div>
                <div>
                  <h3 className="text-3xl md:text-4xl font-bold text-primary">{item.pct}%</h3>
                </div>
              </div>
              <h4 className={`text-base md:text-lg font-bold text-gray-900 mb-1 ${isUnlocked ? "" : "blur-[10px] opacity-40 select-none"}`}>
                {item.title}
              </h4>
              {item.subtitle && (
                <p className={`text-xs md:text-sm text-gray-600 transition ${isUnlocked ? "" : "blur-[10px] opacity-40 select-none"}`}>
                  {item.subtitle}
                </p>
              )}
              {!isUnlocked && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-primary/95 text-white text-xs md:text-sm font-semibold px-4 py-2 rounded-full shadow-lg">
                    {t.unlockCardCta}
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {normalizedLabelLines.length > 0 && (
        <div className={`${displayItems.length > 0 ? "mt-6" : "mt-0"} p-4 bg-gray-50 border-l-4 border-primary rounded-r-lg`}>
          <div className="text-sm md:text-base text-gray-700 font-medium space-y-1">
            {normalizedLabelLines.map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
