"use client";

import { WizardState } from "./types";
import { Check, ClipboardList, MapPin, Truck, Calendar, ShoppingBag } from "lucide-react";
import { formatArabicDate } from "@/utils/arabicFormat";

interface TrackingStepProps {
  formData: WizardState;
  onReset: () => void;
}

export default function TrackingStep({ formData, onReset }: TrackingStepProps) {
  const steps = [
    { label: "تم التأكيد", date: "اليوم" },
    { label: "قيد المعالجة", date: "قيد التنفيذ" },
    { label: "قيد الشحن", date: "قيد الانتظار" },
    { label: "تم التسليم", date: "قيد الانتظار" },
    { label: "تم التركيب", date: "قيد الانتظار" },
  ];

  // Selected Items aggregation
  const furnitureItems = formData.selectedFurniture.map((item) => ({
    name: item.name,
    category: "الأثاث",
    qty: `${item.qty || 1} مجموعة`,
    status: "تم التجهيز",
  }));

  const materialItems = formData.selectedMaterials.map((item) => {
    let quantityText = "مجموعة 1";
    if (item.category.toLowerCase() === "flooring") {
      quantityText = `${formData.sizeSqft} قدم مربع`;
    } else if (item.category.toLowerCase() === "wall panels" || item.category.toLowerCase() === "walls") {
      quantityText = `${Math.round(formData.sizeSqft * 0.3)} قدم مربع`;
    }
    return {
      name: item.name,
      category: item.category,
      qty: quantityText,
      status: "قيد التحضير",
    };
  });

  // Combined list, fallback to dummy data from mockup if empty
  const itemsList =
    furnitureItems.length > 0 || materialItems.length > 0
      ? [...materialItems, ...furnitureItems]
      : [
          { name: "بلاط كالاكاتا إيطالي", category: "الأرضيات", qty: "1,200 قدم مربع", status: "قيد التحضير" },
          { name: "أرضيات SPC مقاومة للماء", category: "الأرضيات", qty: "900 قدم مربع", status: "قيد التحضير" },
          { name: "كنبة فاخرة على شكل L", category: "الأثاث", qty: "2 مجموعة", status: "تم التجهيز" },
          { name: "ألواح جدارية فحمية مخددة", category: "الجدران", qty: "200 قدم مربع", status: "قيد التحضير" },
        ];

  // Expected date is 45 days from today
  const getExpectedDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 45);
    return formatArabicDate(d.toISOString());
  };

  return (
    <div className="space-y-8 animate-msgIn">
      {/* Title */}
      <div className="border-b border-slate-100 pb-5">
        <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider inline-flex items-center gap-1 mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          تتبع الطلب النشط
        </span>
        <h2 className="text-2xl font-bold font-figtree text-slate-800">
          الطلب #ORD-1256 <span className="text-[#C2A349] font-medium text-sm bg-[#C2A349]/10 px-2.5 py-0.5 rounded-lg ml-2">قيد التنفيذ</span>
        </h2>
        <p className="text-slate-500 text-sm mt-1">
          تابع مراحل التجهيز والتركيب لخطة التصميم المخصصة لك.
        </p>
      </div>

      {/* Progress Timeline Tracker */}
      <div className="bg-slate-50 border border-slate-100 p-6 rounded-3xl">
        <div className="relative flex justify-between items-center max-w-3xl mx-auto py-6">
          {/* Connector Line */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 rounded-full" />
          <div className="absolute top-1/2 left-0 w-1/4 h-1 bg-[#C2A349] -translate-y-1/2 rounded-full transition-all duration-500" />

          {steps.map((s, idx) => {
            const isCompleted = idx < 1;
            const isActive = idx === 1;

            return (
              <div key={idx} className="relative z-10 flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    isCompleted
                      ? "bg-[#C2A349] border-[#C2A349] text-white shadow-md shadow-[#C2A349]/20"
                      : isActive
                      ? "bg-white border-[#C2A349] text-[#C2A349] ring-4 ring-[#C2A349]/10 scale-110 font-bold"
                      : "bg-white border-slate-300 text-slate-400"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    <span className="text-xs">{idx + 1}</span>
                  )}
                </div>
                <span
                  className={`text-xs font-bold mt-2.5 block ${
                    isActive ? "text-[#C2A349]" : isCompleted ? "text-slate-700" : "text-slate-400 font-medium"
                  }`}
                >
                  {s.label}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {s.date}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shipment & Meta info card */}
      <div className="grid md:grid-cols-4 gap-6 bg-white border border-slate-200/80 p-6 rounded-3xl">
        <div className="flex gap-3">
          <MapPin className="w-5 h-5 text-[#C2A349] shrink-0 mt-0.5" />
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">عنوان التسليم</span>
            <span className="text-sm font-bold text-slate-800">{formData.location || "دبي مارينا، دبي، الإمارات"}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <Calendar className="w-5 h-5 text-[#C2A349] shrink-0 mt-0.5" />
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">موعد التسليم المتوقع</span>
            <span className="text-sm font-bold text-slate-800">{getExpectedDate()}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <Truck className="w-5 h-5 text-[#C2A349] shrink-0 mt-0.5" />
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">مصدر التوريد</span>
            <span className="text-sm font-bold text-slate-800">توريد مباشر من مصانع أبيل</span>
          </div>
        </div>

        <div className="flex gap-3">
          <ClipboardList className="w-5 h-5 text-[#C2A349] shrink-0 mt-0.5" />
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">رقم التتبع</span>
            <span className="text-sm font-bold text-slate-800 font-mono">TRK-987654321</span>
          </div>
        </div>
      </div>

      {/* Order Itemized Checklist */}
      <div className="space-y-3">
        <h3 className="text-base font-bold font-figtree text-slate-800 flex items-center gap-1.5">
          <ShoppingBag className="w-5 h-5 text-[#C2A349]" />
          قائمة عناصر الطلب
        </h3>
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                <th className="px-5 py-3.5">العناصر المختارة</th>
                <th className="px-5 py-3.5">الفئة</th>
                <th className="px-5 py-3.5 text-left">الكمية</th>
                <th className="px-5 py-3.5 text-left">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {itemsList.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition">
                  <td className="px-5 py-3.5 font-bold text-slate-800">{item.name}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-500 capitalize">{item.category}</td>
                  <td className="px-5 py-3.5 text-left font-mono font-bold text-slate-600">{item.qty}</td>
                  <td className="px-5 py-3.5 text-left">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C2A349]/10 text-[#8c7430]">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Back button */}
      <div className="flex justify-between border-t border-slate-100 pt-8 mt-8">
        <button
          type="button"
          onClick={onReset}
          className="px-6 py-3.5 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-[#C2A349]/10"
        >
          تكوين مشروع جديد
        </button>
      </div>
    </div>
  );
}
