"use client";

import { useState } from "react";
import { calculateCosts, StepProps } from "./types";
import { TrendingUp, Sofa, Paintbrush, Hammer, Wrench, Briefcase, ArrowRight, ArrowLeft } from "lucide-react";

export default function EstimateSummaryStep({
  formData,
  onNext,
  onBack,
}: StepProps) {
  const costs = calculateCosts(formData);
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  const categories = [
    {
      id: "furniture",
      name: "الأثاث والديكور",
      value: costs.furniture,
      color: "#C2A349",
      icon: Sofa,
      desc: "أثاث منفصل، أعمال خشبية، وتركيبات إضاءة",
    },
    {
      id: "materials",
      name: "مواد الأسطح",
      value: costs.materials,
      color: "#2E5BFF",
      icon: Paintbrush,
      desc: "أرضيات، ألواح جدارية، تكسية، وبلاط",
    },
    {
      id: "labor",
      name: "عمالة التركيب",
      value: costs.labor,
      color: "#00C5A4",
      icon: Hammer,
      desc: "بلاط، نجارة، دهان، وأعمال بناء",
    },
    {
      id: "mep",
      name: "خدمات الكهرباء والميكانيكا والسباكة",
      value: costs.mep,
      color: "#FF9500",
      icon: Wrench,
      desc: "مسارات ميكانيكية وكهربائية وسباكة",
    },
    {
      id: "other",
      name: "إدارة المشروع واللوجستيات",
      value: costs.other,
      color: "#8E8E93",
      icon: Briefcase,
      desc: "إدارة المشروع، الموافقات، والتنظيف",
    },
  ];

  const total = costs.total;

  // Calculate SVG segment paths
  let accumulatedPercent = 0;
  const donutSegments = categories.map((cat) => {
    const percent = total > 0 ? (cat.value / total) * 100 : 0;
    const startPercent = accumulatedPercent;
    accumulatedPercent += percent;
    return {
      ...cat,
      percent,
      startPercent,
    };
  });

  const size = 220;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="space-y-8 animate-msgIn">
      <div className="space-y-2">
        <h2 className="text-2xl font-black font-figtree text-slate-800 tracking-tight">ملخص تقدير التكلفة</h2>
        <p className="text-slate-500 text-sm">
          تحليل تكلفة دقيق يتم حسابه ديناميكيا لمساحة{" "}
          <span className="font-bold text-slate-800 font-mono">
            {formData.sizeSqft} قدم مربع
          </span>{" "}
          الخاصة بك بمعايير{" "}
          <span className="font-bold text-[#b0923e] capitalize">
            {formData.grade.replace("grade-", "الفئة ")}
          </span>{" "}
          .
        </p>
      </div>

      <div className="grid md:grid-cols-5 gap-8 items-center bg-slate-50/50 border border-slate-200/60 rounded-3xl p-6 md:p-8">
        {/* Left Side: Summary Figure and breakdown list */}
        <div className="md:col-span-3 space-y-6">
          <div className="bg-white p-6 border border-slate-200/80 rounded-2xl shadow-sm relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-24 h-24 bg-[#C2A349]/5 rounded-bl-full pointer-events-none" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1">
              التكلفة التقديرية للمشروع
            </span>
            <div className="flex items-baseline gap-2.5">
              <span className="text-4xl font-black text-[#C2A349] font-figtree tracking-tight">
                {total.toLocaleString()} د.إ
              </span>
              <span className="text-xs text-slate-400 font-bold font-mono bg-slate-100 px-2 py-1 rounded-md">
                {Math.round(total / (formData.sizeSqft || 1200))} د.إ/قدم مربع
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-2.5 flex items-center gap-1.5 font-medium">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              تكلفة ديناميكية بناء على معايير قطاع البناء في دبي.
            </p>
          </div>

          <div className="space-y-2">
            {categories.map((cat) => {
              const isHovered = hoveredSegment === cat.id;
              const percentage = total > 0 ? Math.round((cat.value / total) * 100) : 0;
              const IconComp = cat.icon;
              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => setHoveredSegment(cat.id)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all duration-300 ${
                    isHovered
                      ? "bg-white border-slate-350 shadow-md scale-[1.01]"
                      : "bg-transparent border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="p-2.5 rounded-xl text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: cat.color }}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-sm text-slate-800 block tracking-tight">
                        {cat.name}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold block leading-none mt-0.5">
                        {cat.desc}
                      </span>
                    </div>
                  </div>

                  <div className="text-left">
                    <span className="font-extrabold text-sm text-slate-800 block font-mono">
                      {cat.value.toLocaleString()} د.إ
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold font-mono">
                      %{percentage}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Donut Chart visualization */}
        <div className="md:col-span-2 flex flex-col items-center justify-center py-4 bg-white border border-slate-250/60 rounded-3xl p-6 shadow-sm">
          <div className="relative w-[220px] h-[220px]">
            <svg width={size} height={size} className="transform -rotate-90">
              {donutSegments.map((segment) => {
                const strokeDashoffset =
                  circumference - (segment.percent / 100) * circumference;
                const strokeDasharray = `${circumference} ${circumference}`;
                const rotation = (segment.startPercent / 100) * 360;
                const isHovered = hoveredSegment === segment.id;

                return (
                  <circle
                    key={segment.id}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="transparent"
                    stroke={segment.color}
                    strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-300 cursor-pointer"
                    style={{
                      transformOrigin: "center",
                      transform: `rotate(${rotation}deg)`,
                    }}
                    onMouseEnter={() => setHoveredSegment(segment.id)}
                    onMouseLeave={() => setHoveredSegment(null)}
                  />
                );
              })}
            </svg>

            {/* Inner label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2 truncate max-w-[150px]">
                {hoveredSegment
                  ? categories.find((c) => c.id === hoveredSegment)?.name
                  : "الإجمالي التقديري"}
              </span>
              <span className="text-xl font-extrabold text-slate-800 font-figtree mt-0.5 tracking-tight">
                {(hoveredSegment
                  ? categories.find((c) => c.id === hoveredSegment)?.value || 0
                  : total
                ).toLocaleString()}{" "}
                د.إ
              </span>
            </div>
          </div>

          <p className="text-center text-[10px] text-slate-400 mt-6 leading-relaxed max-w-[190px] font-medium">
            مرر فوق أجزاء المخطط أو الفئات لمراجعة تفاصيل التكلفة المخصصة.
          </p>
        </div>
      </div>

      {/* Suggestion banner */}
      <div className="bg-[#C2A349]/5 border border-[#C2A349]/20 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-[#8c7430] font-figtree">
            خصص قوائم الخامات والأثاث
          </h4>
          <p className="text-xs text-slate-500">
            اضغط التالي لتخصيص الأرضيات وخيارات الأثاث من كتالوج المشروع.
          </p>
        </div>
        <button
          type="button"
          onClick={onNext}
          className="w-full sm:w-auto px-5 py-3 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white rounded-xl text-xs font-bold shadow-md shadow-[#C2A349]/10 transition duration-300"
        >
          اختر الأثاث
        </button>
      </div>

      {/* Navigation */}
      <div className="flex justify-between border-t border-slate-100 pt-8 mt-8">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition text-sm flex items-center gap-1.5"
        >
          <ArrowRight className="w-4 h-4" />
          رجوع
        </button>
        <button
          type="button"
          onClick={onNext}
          className="px-8 py-3.5 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-[#C2A349]/15"
        >
          التالي: كتالوج الأثاث
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
