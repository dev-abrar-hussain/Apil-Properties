"use client";

import { useState } from "react";
import { Sparkles, RefreshCw, Bookmark, BookmarkCheck, ArrowRight, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { StepProps } from "./types";

const STYLE_RENDERS: Record<string, string[]> = {
  modern: [
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1618219942942-be90961b8593?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1618221381711-42ca8ab6e908?auto=format&fit=crop&w=1200&q=80",
  ],
  minimal: [
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1617806118233-18e1db207f62?auto=format&fit=crop&w=1200&q=80",
  ],
  luxury: [
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
  ],
  scandinavian: [
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80",
  ],
  classic: [
    "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1615529162924-f8605388461d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1617103996702-96ff29b1c467?auto=format&fit=crop&w=1200&q=80",
  ],
  rustic: [
    "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1544207627-2f4764b1eaad?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80",
  ],
  boho: [
    "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
  ],
  industrial: [
    "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1532372320978-9b4d8a3e024b?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80",
  ],
};

const DEFAULT_IMAGES = [
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1618219942942-be90961b8593?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1618221381711-42ca8ab6e908?auto=format&fit=crop&w=1200&q=80",
];

export default function DesignResultStep({
  formData,
  onChange,
  onNext,
  onBack,
}: StepProps) {
  const selectedStyle = formData.style || "modern";
  const renders = STYLE_RENDERS[selectedStyle] || DEFAULT_IMAGES;
  const activeIndex = formData.aiImageIndex ?? 0;

  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const styleNames: Record<string, string> = {
    modern: "عصري",
    minimal: "بسيط (مينيمال)",
    luxury: "فاخر",
    scandinavian: "إسكندنافي",
    classic: "كلاسيكي",
    rustic: "ريفي",
    boho: "بوهيمي",
    industrial: "صناعي",
  };

  const handleRegenerate = () => {
    setIsRegenerating(true);
    setTimeout(() => {
      setIsRegenerating(false);
      const nextIndex = (activeIndex + 1) % renders.length;
      onChange({ aiImageIndex: nextIndex });
    }, 1500);
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
  };

  const activeImage = renders[activeIndex] || DEFAULT_IMAGES[0];

  return (
    <div className="space-y-8 animate-msgIn">
      {/* Header section with upgraded styles */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50 border border-slate-100 p-5 rounded-3xl">
        <div className="space-y-1">
          <h2 className="text-2xl font-black font-figtree flex items-center gap-2 text-slate-800 tracking-tight">
            <span className="p-1.5 bg-[#C2A349]/10 rounded-xl text-[#C2A349]">
              <Sparkles className="w-5 h-5" />
            </span>
            نتيجة التصميم عبر الذكاء الاصطناعي
          </h2>
          <p className="text-slate-500 text-sm">
            إليك المخطط والتصميم الداخلي المولد بالنمط <span className="font-bold text-[#b0923e]">{styleNames[selectedStyle] || selectedStyle}</span>.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="flex-1 md:flex-initial px-5 py-3 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${isRegenerating ? "animate-spin" : ""}`} />
            إعادة التوليد
          </button>
          <button
            type="button"
            onClick={handleSave}
            className={`flex-1 md:flex-initial px-5 py-3 border rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 ${
              isSaved
                ? "bg-emerald-50 border-emerald-200 text-emerald-600 shadow-sm"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4" />
                تم الحفظ
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                حفظ التصميم
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Preview Frame with smooth image swap */}
      <div className="relative aspect-[16/9] w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 group">
        {/* Loading Overlay */}
        <AnimatePresence>
          {isRegenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 bg-slate-950/70 backdrop-blur-md flex flex-col items-center justify-center text-white space-y-4"
            >
              <RefreshCw className="w-10 h-10 animate-spin text-[#C2A349]" />
              <span className="font-extrabold text-sm uppercase tracking-wider text-slate-200">جارٍ توليد زاوية رؤية جديدة...</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.img
          key={activeImage}
          initial={{ opacity: 0.6, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          src={activeImage}
          alt={`AI generated ${selectedStyle} design render`}
          className="w-full h-full object-cover"
        />

        {/* Floating details badge */}
        <div className="absolute bottom-4 right-4 left-4 md:left-auto bg-black/60 backdrop-blur-md border border-white/10 px-4 py-2.5 rounded-2xl text-white text-xs font-semibold flex items-center justify-between md:justify-start gap-3 shadow-lg">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">اكتمل التصميم الذكي</span>
          </div>
          <span className="w-px h-3 bg-white/20 hidden md:block" />
          <span className="text-slate-100">
            {formData.projectName || "مشروع دبي"} • {(formData.sizeSqft || 1200).toLocaleString()} قدم مربع
          </span>
        </div>
      </div>

      {/* Thumbnails grid */}
      <div className="space-y-3 bg-slate-50/50 border border-slate-100 p-5 rounded-3xl">
        <label className="text-xs font-bold uppercase tracking-widest text-slate-400 block">
          زوايا ومنظورات بديلة للمخطط
        </label>
        <div className="grid grid-cols-4 gap-4">
          {renders.map((imgUrl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChange({ aiImageIndex: idx })}
              className={`relative rounded-2xl overflow-hidden aspect-[4/3] border-3 transition-all duration-300 group ${
                idx === activeIndex
                  ? "border-[#C2A349] ring-4 ring-[#C2A349]/15 scale-[1.02]"
                  : "border-slate-200/60 hover:border-slate-450 hover:scale-[1.01]"
              }`}
            >
              <img
                src={imgUrl}
                alt={`Render thumbnail ${idx + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className={`absolute inset-0 bg-slate-900/10 transition-opacity duration-300 ${
                  idx === activeIndex ? "opacity-0" : "group-hover:opacity-0"
                }`}
              />
              <span className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded-lg text-[9px] font-extrabold text-white font-mono uppercase tracking-wider">
                زاوية {idx + 1}
              </span>
            </button>
          ))}
        </div>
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
          التالي: تقدير التكلفة
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
