"use client";

import React from "react";
import { User, Phone, Mail, Calendar, Check, ChevronRight } from "lucide-react";
import { StepProps } from "./types";

interface ContactStepProps extends StepProps {
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
}

export default function ContactStep({ formData, onChange, onBack, onSubmit, submitting }: ContactStepProps) {
  
  const isFormValid =
    formData.contactInfo.fullName.trim() &&
    formData.contactInfo.phone.trim() &&
    formData.contactInfo.email.trim();

  const handleContactChange = (field: string, value: string) => {
    onChange({
      contactInfo: {
        ...formData.contactInfo,
        [field]: value,
      },
    });
  };

  return (
    <div className="space-y-8 animate-msgIn">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold font-figtree">أوشكت على الانتهاء!</h2>
        <p className="text-slate-500 text-sm">يرجى إدخال بيانات الاتصال الخاصة بك ليقوم فريق التصميم لدينا بمراجعة متطلباتك والتواصل معك.</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Name */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 block">الاسم الكامل *</label>
            <div className="relative">
              <User className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                required
                placeholder="مثال: محمد أحمد"
                value={formData.contactInfo.fullName}
                onChange={(e) => handleContactChange("fullName", e.target.value)}
                className="pr-12 pl-4 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#C2A349]/20 focus:border-[#C2A349] outline-none w-full text-base transition text-right"
              />
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 block">رقم الهاتف / واتساب *</label>
            <div className="relative">
              <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="tel"
                required
                placeholder="مثال: 971501234567+"
                value={formData.contactInfo.phone}
                onChange={(e) => handleContactChange("phone", e.target.value)}
                className="pr-12 pl-4 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#C2A349]/20 focus:border-[#C2A349] outline-none w-full text-base transition text-right"
                dir="ltr"
              />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Email */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 block">البريد الإلكتروني *</label>
            <div className="relative">
              <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="email"
                required
                placeholder="مثال: info@example.com"
                value={formData.contactInfo.email}
                onChange={(e) => handleContactChange("email", e.target.value)}
                className="pr-12 pl-4 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#C2A349]/20 focus:border-[#C2A349] outline-none w-full text-base transition text-right"
                dir="ltr"
              />
            </div>
          </div>

          {/* Timeframe */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 block">الإطار الزمني المفضل لبدء المشروع</label>
            <div className="relative">
              <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <select
                value={formData.contactInfo.timeframe}
                onChange={(e) => handleContactChange("timeframe", e.target.value)}
                className="pr-12 pl-4 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#C2A349]/20 focus:border-[#C2A349] outline-none w-full text-base bg-white cursor-pointer transition appearance-none text-right"
              >
                <option value="Immediate (Within 2 weeks)">فوري (خلال أسبوعين)</option>
                <option value="Within 1 Month">خلال شهر واحد</option>
                <option value="1 to 3 Months">من شهر إلى 3 أشهر</option>
                <option value="Just planning / Gathering Ideas">قيد التخطيط / جمع أفكار فقط</option>
              </select>
            </div>
          </div>
        </div>

        {/* Additional Instructions */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 block">متطلبات أو ملاحظات خاصة (اختياري)</label>
          <textarea
            rows={4}
            placeholder="أخبرنا بأي تفاصيل أو أفكار أو مواد ترغب في تضمينها..."
            value={formData.contactInfo.message}
            onChange={(e) => handleContactChange("message", e.target.value)}
            className="px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#C2A349]/20 focus:border-[#C2A349] outline-none w-full text-sm transition text-right"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-between border-t border-slate-100 pt-8 mt-8">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition text-sm flex items-center gap-1.5"
          >
            <ChevronRight className="w-4 h-4" />
            السابق
          </button>
          
          <button
            type="submit"
            disabled={submitting || !isFormValid}
            className="px-8 py-3.5 bg-[#C2A349] hover:bg-[#C2A349]/90 disabled:bg-[#C2A349]/50 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-[#C2A349]/10"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                جارٍ الإرسال...
              </>
            ) : (
              <>
                إرسال وطلب استشارة مجانية
                <Check className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
