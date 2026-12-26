"use client";

import { Check, Sparkles } from "lucide-react";
import { StepProps } from "./types";

const STYLE_OPTIONS = [
  {
    id: "modern",
    label: "عصري",
    desc: "خطوط نظيفة، ألوان حيادية، زجاج، وأشكال هندسية.",
  },
  {
    id: "minimal",
    label: "بسيط",
    desc: "بساطة عالية، تخطيط خال من الفوضى، ووظائف عملية.",
  },
  {
    id: "luxury",
    label: "فاخر / راق",
    desc: "رخام نادر، لمسات ذهبية، أثاث مخملي، وإضاءة محيطية.",
  },
  {
    id: "scandinavian",
    label: "اسكندنافي",
    desc: "خشب فاتح، خامات طبيعية، أجواء مريحة، ولمسات نباتية.",
  },
  {
    id: "classic",
    label: "كلاسيكي / تقليدي",
    desc: "نقوش خشبية غنية، تخطيطات متناظرة، وتفاصيل عتيقة.",
  },
  {
    id: "rustic",
    label: "ريفي",
    desc: "خشب خام، عناصر حجرية، أقمشة دافئة، وتشطيبات طبيعية.",
  },
  {
    id: "boho",
    label: "بوهيمي",
    desc: "خامات متعددة، نقوش حيوية، قطع عتيقة، وأجواء مريحة.",
  },
  {
    id: "industrial",
    label: "صناعي",
    desc: "طوب مكشوف، لمسات معدنية، أرضيات خرسانية، ومساحات مفتوحة.",
  },
];

const GRADE_OPTIONS = [
  {
    id: "grade-c",
    label: "الفئة C - قياسية",
    priceText: "300 - 500 د.إ / قدم مربع",
    desc: "تركز على خامات محلية متينة واقتصادية، تشطيبات قياسية نظيفة، وتنفيذ سريع.",
  },
  {
    id: "grade-b",
    label: "الفئة B - مميزة",
    priceText: "600 - 900 د.إ / قدم مربع",
    desc: "خامات مستوردة عالية الجودة، خزائن مخصصة، تصميم إضاءة متقدم، وتشطيب دهان مميز.",
  },
  {
    id: "grade-a",
    label: "الفئة A - فاخرة",
    priceText: "+1,000 د.إ / قدم مربع",
    desc: "تصميم مخصص بالكامل، رخام نادر، أعمال خشبية إيطالية، أتمتة منزلية، إضاءة مصممة، وأقمشة فاخرة.",
  },
];

export default function StyleGradeStep({ formData, onChange, onNext, onBack }: StepProps) {
  const isStepValid = formData.style && formData.grade;

  return (
    <div className="space-y-8 animate-msgIn">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold font-figtree">اختيار النمط والفئة</h2>
        <p className="text-slate-500 text-sm">حدد الاتجاه الجمالي ومستوى جودة الخامات المفضل لديك.</p>
      </div>

      {/* Style Selection Cards */}
      <div className="space-y-3">
        <label className="text-sm font-bold uppercase tracking-wider text-slate-500 block">اختر نمط التصميم</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {STYLE_OPTIONS.map((style) => {
            const isSelected = formData.style === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onChange({ style: style.id })}
                className={`p-5 rounded-2xl border-2 text-left transition flex flex-col justify-between min-h-[140px] group relative ${
                  isSelected
                    ? "border-[#C2A349] bg-[#C2A349]/15 ring-2 ring-[#C2A349]/10 text-slate-900 font-semibold"
                    : "border-slate-200 bg-white hover:border-slate-300 text-slate-800"
                }`}
              >
                <div>
                  <h4 className="font-bold text-base text-slate-800 flex items-center gap-2">
                    {style.label}
                    {isSelected && <Sparkles className="w-4 h-4 text-[#C2A349]" />}
                  </h4>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{style.desc}</p>
                </div>

                {isSelected && (
                  <div className="absolute top-3 right-3 bg-[#C2A349] text-white rounded-full p-0.5 animate-msgIn">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Material Grade Selection */}
      <div className="space-y-4 border-t border-slate-100 pt-6">
        <label className="text-sm font-bold uppercase tracking-wider text-slate-500 block">اختر فئة جودة الخامات</label>
        <div className="space-y-3">
          {GRADE_OPTIONS.map((grade) => {
            const isSelected = formData.grade === grade.id;
            return (
              <button
                key={grade.id}
                type="button"
                onClick={() => onChange({ grade: grade.id })}
                className={`p-5 border-2 rounded-2xl text-left transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full relative ${
                  isSelected
                    ? "border-[#C2A349] bg-[#C2A349]/10 text-[#b0923e] font-semibold"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                }`}
              >
                <div className="space-y-1 max-w-xl">
                  <span className="font-bold text-base block text-slate-800">{grade.label}</span>
                  <p className="text-xs text-slate-500 leading-relaxed">{grade.desc}</p>
                </div>
                
                <div className="text-right sm:shrink-0 flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 border-slate-100 pt-2 sm:pt-0">
                  <span className="font-mono text-sm font-semibold bg-slate-100 text-slate-700 px-3 py-1 rounded-lg">
                    {grade.priceText}
                  </span>
                </div>

                {isSelected && (
                  <div className="absolute top-3 right-3 sm:top-auto sm:right-auto sm:relative sm:ml-4 bg-[#C2A349] text-white rounded-full p-0.5 animate-msgIn">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-between border-t border-slate-100 pt-8 mt-8">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition text-sm flex items-center gap-1.5"
        >
          رجوع
        </button>
        <button
          type="button"
          disabled={!isStepValid}
          onClick={onNext}
          className="px-8 py-3.5 bg-[#C2A349] hover:bg-[#C2A349]/90 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-[#C2A349]/10 disabled:shadow-none"
        >
          الخطوة التالية
        </button>
      </div>
    </div>
  );
}
