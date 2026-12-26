"use client";

import { useState } from "react";
import { calculateCosts, StepProps } from "./types";
import { Download, Share2, Save, CheckCircle, ArrowRight, ArrowLeft } from "lucide-react";

export default function EstimateProposalStep({
  formData,
  onNext,
  onBack,
}: StepProps) {
  const costs = calculateCosts(formData);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleShare = () => {
    setCopied(true);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(
      `عرض التصميم الداخلي من APIL - الإجمالي: AED ${costs.total.toLocaleString()} - ${formData.projectName || "شقتي"}`
      );
    }
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDownload = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const includesList = [
    "تصاميم ورندرات ثلاثية الأبعاد 3D فائقة الواقعية",
    "لوحة أفكار وألوان ومواد تفصيلية (Mood Board)",
    "معاينة ورفع مساحي هندسي دقيق بالليزر في الموقع",
    "مدير مشروع مخصص ومقاولون معتمدون",
    "إدارة وتنسيق كامل لعمليات التوريد والمشتريات",
    "توصيل وتركيب وتأثيث وتنظيف متكامل",
    "ضمان شامل لجودة الهيكل والمواد لمدة عام كامل",
  ];

  return (
    <div className="space-y-8 animate-msgIn print:text-black" dir="rtl">
      <div className="space-y-2 print:hidden text-right">
        <h2 className="text-2xl font-bold font-figtree">معاينة التقدير المالي والمقترح</h2>
        <p className="text-slate-500 text-sm">
          راجع ملخص مواصفات مشروعك المقترح وتفاصيل التكلفة المقدرة.
        </p>
      </div>

      {/* Document board layout */}
      <div className="grid md:grid-cols-3 gap-6 bg-slate-50/50 border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm relative text-right">
        {/* Project Details column */}
        <div className="space-y-5 bg-white border border-slate-100 p-6 rounded-2xl">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            ملخص المشروع
          </h4>
          
          <div className="space-y-3.5">
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">اسم المشروع</span>
              <span className="text-sm font-bold text-slate-800">{formData.projectName || "مشروع بدون اسم"}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">نوع العقار</span>
              <span className="text-sm font-bold text-slate-800 capitalize">{formData.projectType || "شقة"}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">موقع المشروع</span>
              <span className="text-sm font-bold text-slate-800">{formData.location || "دبي مارينا"}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">مساحة المشروع</span>
              <span className="text-sm font-bold text-slate-800 font-mono">{(formData.sizeSqft || 1200).toLocaleString()} قدم مربع</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">نمط التصميم المختار</span>
              <span className="text-sm font-bold text-slate-800 capitalize">{formData.style || "عصري"}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">فئة وجودة المواد</span>
              <span className="text-sm font-bold text-slate-800 capitalize">
                {formData.grade === "grade-a" ? "الفئة A - النخبوية" : formData.grade === "grade-c" ? "الفئة C - القياسية" : "الفئة B - المتميزة"}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing column */}
        <div className="space-y-5 bg-white border border-slate-100 p-6 rounded-2xl">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            تفاصيل التكاليف المقدرة
          </h4>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">الأثاث والديكور:</span>
              <span className="font-bold text-slate-800 font-mono">{costs.furniture.toLocaleString()} د.إ</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">مواد التشطيب:</span>
              <span className="font-bold text-slate-800 font-mono">{costs.materials.toLocaleString()} د.إ</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">أجور التركيب والعمالة:</span>
              <span className="font-bold text-slate-800 font-mono">{costs.labor.toLocaleString()} د.إ</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">الأعمال الكهروميكانيكية (MEP):</span>
              <span className="font-bold text-slate-800 font-mono">{costs.mep.toLocaleString()} د.إ</span>
            </div>
            <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">مصروفات أخرى وإشراف:</span>
              <span className="font-bold text-slate-800 font-mono">{costs.other.toLocaleString()} د.إ</span>
            </div>

            <div className="pt-2">
              <span className="text-[10px] text-slate-400 font-bold block uppercase">الإجمالي التقديري</span>
              <span className="text-2xl font-extrabold text-[#C2A349] block font-figtree">
                {costs.total.toLocaleString()} د.إ
              </span>
              <span className="text-[10px] text-slate-400 block font-mono mt-1">
                النطاق المتوقع: {Math.round(costs.total * 0.9).toLocaleString()} د.إ - {Math.round(costs.total * 1.1).toLocaleString()} د.إ
              </span>
            </div>
          </div>
        </div>

        {/* Inclusion list column */}
        <div className="space-y-5 bg-white border border-slate-100 p-6 rounded-2xl">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            ما يشمله هذا العرض
          </h4>

          <div className="space-y-3.5">
            {includesList.map((item, idx) => (
              <div key={idx} className="flex gap-2.5 items-start">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-600 font-medium leading-tight">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action triggers */}
      <div className="flex items-center gap-3 justify-center py-2 flex-wrap print:hidden">
        <button
          type="button"
          onClick={handleDownload}
          className="px-5 py-3 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
        >
          <Download className="w-4 h-4" />
          تحميل المخطط بصيغة PDF
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="px-5 py-3 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
        >
          <Share2 className="w-4 h-4" />
          {copied ? "تم نسخ الرابط!" : "مشاركة رابط المقترح"}
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="px-5 py-3 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
        >
          <Save className="w-4 h-4" />
          {saved ? "تم الحفظ!" : "حفظ مسودة المشروع"}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex justify-between border-t border-slate-100 pt-8 mt-8 print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition text-sm flex items-center gap-1.5"
        >
          <ArrowRight className="w-4 h-4" />
          الرجوع
        </button>
        <button
          type="button"
          onClick={onNext}
          className="px-8 py-3.5 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-[#C2A349]/15"
        >
          التالي: إرسال البيانات
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
