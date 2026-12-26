"use client";

import { useEffect, useState } from "react";
import { Sparkles, Check, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { StepProps } from "./types";

export default function AIGenerationStep({ formData, onNext }: StepProps) {
  const [progress, setProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    "تحليل المساحة والأبعاد الخاصة بك",
    `تطبيق النمط المختار (${formData.style || "عصري"})`,
    `تحسين المخططات وفق جودة المواد (${
      formData.grade === "grade-a"
        ? "الفئة الأولى - النخبة"
        : formData.grade === "grade-b"
        ? "الفئة الثانية - المتميزة"
        : "الفئة القياسية"
    })`,
    "توليد مناظير ثلاثية الأبعاد واقعية 3D",
  ];

  useEffect(() => {
    // Total duration: 3000ms. Progress updates every 30ms (1% increment)
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 30);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress < 25) {
      setActiveStep(0);
    } else if (progress < 50) {
      setActiveStep(1);
    } else if (progress < 75) {
      setActiveStep(2);
    } else if (progress < 98) {
      setActiveStep(3);
    } else {
      setActiveStep(4); // All done
      const timeout = setTimeout(() => {
        onNext();
      }, 700);
      return () => clearTimeout(timeout);
    }
  }, [progress, onNext]);

  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-10 max-w-xl mx-auto text-center animate-msgIn">
      {/* Circular Progress Design with Premium Ambient Glow */}
      <div className="relative flex items-center justify-center w-40 h-40">
        {/* Multilayer Pulsing Glow */}
        <div className="absolute inset-0 bg-[#C2A349]/10 rounded-full blur-2xl animate-pulse" />
        <div className="absolute -inset-2 bg-gradient-to-tr from-[#C2A349]/20 to-amber-500/5 rounded-full blur-xl opacity-60 animate-spin-slow" />

        {/* Circular SVG Progress with Gradients */}
        <svg className="w-full h-full transform -rotate-90">
          <defs>
            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C2A349" />
              <stop offset="100%" stopColor="#E2C974" />
            </linearGradient>
          </defs>
          <circle
            cx="80"
            cy="80"
            r="66"
            className="stroke-slate-100/80"
            strokeWidth="6"
            fill="transparent"
          />
          <circle
            cx="80"
            cy="80"
            r="66"
            stroke="url(#goldGradient)"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 66}
            strokeDashoffset={2 * Math.PI * 66 * (1 - progress / 100)}
            strokeLinecap="round"
            className="transition-all duration-100 ease-out"
          />
        </svg>

        {/* Inner Content with Floating Icon */}
        <div className="absolute flex flex-col items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
            className="mb-1"
          >
            <Sparkles className="w-8 h-8 text-[#C2A349]" />
          </motion.div>
          <span className="text-3xl font-extrabold font-mono text-slate-800 tracking-tight">
            %{progress}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <span className="text-xs font-extrabold text-[#C2A349] uppercase tracking-widest bg-[#C2A349]/10 px-3 py-1 rounded-full">
          محرك الذكاء الاصطناعي نشط
        </span>
        <h2 className="text-3xl font-black font-figtree text-slate-800 tracking-tight">
          جارٍ تصميم مساحتك المثالية
        </h2>
        <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
          يقوم الذكاء الاصطناعي من أبيل بمطابقة الإحداثيات المكانية وتوليد التشطيبات المخصصة.
        </p>
      </div>

      {/* Premium Progress Checklist Cards */}
      <div className="w-full bg-white/60 backdrop-blur-md border border-slate-200/80 shadow-xl shadow-slate-150/40 rounded-3xl p-6 text-right space-y-4">
        {steps.map((step, idx) => {
          const isDone = activeStep > idx;
          const isActive = activeStep === idx;

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`flex items-center gap-4 p-3 rounded-2xl border transition-all duration-300 ${
                isDone
                  ? "bg-emerald-50/50 border-emerald-100"
                  : isActive
                  ? "bg-amber-50/40 border-amber-200/70 shadow-sm"
                  : "bg-transparent border-transparent opacity-40"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all duration-300 ${
                  isDone
                    ? "bg-emerald-500 border-emerald-500 text-white shadow-sm"
                    : isActive
                    ? "bg-white border-[#C2A349] text-[#C2A349] shadow-sm"
                    : "border-slate-300 text-slate-400"
                }`}
              >
                {isDone ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : isActive ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span className="text-xs font-bold">{idx + 1}</span>
                )}
              </div>
              
              <div className="flex-1">
                <span
                  className={`text-sm font-semibold block transition-colors duration-300 ${
                    isDone
                      ? "text-slate-800 font-bold"
                      : isActive
                      ? "text-[#b0923e]"
                      : "text-slate-500"
                  }`}
                >
                  {step}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Skip Button */}
      <button
        type="button"
        onClick={onNext}
        className="px-6 py-3 bg-slate-100 hover:bg-slate-200 hover:text-slate-800 text-slate-500 font-semibold rounded-2xl text-xs transition duration-300 shadow-sm"
      >
        تخطي المحاكاة وعرض التصاميم
      </button>
    </div>
  );
}
