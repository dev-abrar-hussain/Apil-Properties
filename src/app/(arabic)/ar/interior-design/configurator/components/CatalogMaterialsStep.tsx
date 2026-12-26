"use client";

import { useState, useMemo } from "react";
import { CatalogItem, StepProps } from "./types";
import { Check, Plus, HardHat, SlidersHorizontal, ArrowRight, ArrowLeft } from "lucide-react";

const MATERIALS_CATALOG: CatalogItem[] = [
  {
    id: "m-1",
    name: "رخام كالاكاتا إيطالي فاخر",
    category: "بلاط",
    price: 180,
    grade: "grade-a",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "m-2",
    name: "أرضيات SPC خشبية مقاومة للماء",
    category: "أرضيات",
    price: 35,
    grade: "grade-c",
    image: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "m-3",
    name: "ألواح خشب بلوط هندسي فاخر",
    category: "أرضيات",
    price: 65,
    grade: "grade-b",
    image: "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "m-4",
    name: "ألواح جدارية فحمية مخددة",
    category: "ألواح جدارية",
    price: 55,
    grade: "grade-b",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "m-5",
    name: "دهان جص فينيسي بتشطيب فاخر",
    category: "دهانات",
    price: 25,
    grade: "grade-b",
    image: "https://images.unsplash.com/photo-1562979314-bee7453e911c?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "m-6",
    name: "بورسلين ستاتواريو أبيض ناصع",
    category: "بلاط",
    price: 85,
    grade: "grade-b",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "m-7",
    name: "بلاط وتشطيبات أسقف عازلة للصوت",
    category: "أسقف",
    price: 40,
    grade: "grade-b",
    image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "m-8",
    name: "خرسانة مصقولة عالية اللمعان",
    category: "أرضيات",
    price: 90,
    grade: "grade-a",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=400&q=80",
  },
];

export default function CatalogMaterialsStep({
  formData,
  onChange,
  onNext,
  onBack,
}: StepProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("الكل");
  const [selectedGrade, setSelectedGrade] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(200);

  const toggleCartItem = (item: CatalogItem) => {
    const exists = formData.selectedMaterials.some((m) => m.id === item.id);
    const updated = exists
      ? formData.selectedMaterials.filter((m) => m.id !== item.id)
      : [...formData.selectedMaterials, { ...item, qty: 1 }];
    onChange({ selectedMaterials: updated });
  };

  const filteredCatalog = useMemo(() => {
    return MATERIALS_CATALOG.filter((item) => {
      const matchCat = selectedCategory === "الكل" || item.category === selectedCategory;
      const matchGrade = selectedGrade === "All" || item.grade === selectedGrade;
      const matchPrice = item.price <= maxPrice;
      return matchCat && matchGrade && matchPrice;
    });
  }, [selectedCategory, selectedGrade, maxPrice]);

  return (
    <div className="space-y-8 animate-msgIn">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 border border-slate-100 p-5 rounded-3xl">
        <div className="space-y-1">
          <h2 className="text-2xl font-black font-figtree tracking-tight text-slate-800">كتالوج المواد والتشطيبات</h2>
          <p className="text-slate-550 text-sm">
            اختر مواد الأرضيات، البلاط، والتكسيات الجدارية الفاخرة. تُحسب الأسعار لكل قدم مربع.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#C2A349]/15 border border-[#C2A349]/25 px-4.5 py-2.5 rounded-2xl text-[#8c7430] text-sm font-bold shadow-sm shrink-0">
          <HardHat className="w-4.5 h-4.5 text-[#C2A349]" />
          <span>تم اختيار {formData.selectedMaterials.length} تشطيبات</span>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-8">
        {/* Left Side: Filter Panel */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 space-y-6 self-start shadow-sm">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">
              تصفية النتائج
            </h4>
          </div>

          {/* Category Filter */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              الفئة
            </label>
            <div className="flex flex-wrap gap-2">
              {["الكل", "بلاط", "أرضيات", "ألواح جدارية", "دهانات", "أسقف"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    selectedCategory === cat
                      ? "bg-[#C2A349] border-[#C2A349] text-white shadow-sm"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-350"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grade Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              مستوى الجودة
            </label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white cursor-pointer hover:border-slate-350 focus:border-[#C2A349] outline-none"
            >
              <option value="All">جميع المستويات</option>
              <option value="grade-a">الفئة الأولى - النخبة</option>
              <option value="grade-b">الفئة الثانية - المتميزة</option>
              <option value="grade-c">الفئة الثالثة - القياسية</option>
            </select>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-widest">
              <span>الحد الأقصى للسعر</span>
              <span className="font-bold font-mono text-[#b0923e]">{maxPrice} د.إ / قدم مربع</span>
            </div>
            <input
              type="range"
              min="25"
              max="200"
              step="5"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#C2A349] h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Right Side: Material Card Grid */}
        <div className="md:col-span-3">
          {filteredCatalog.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCatalog.map((item) => {
                const isAdded = formData.selectedMaterials.some((m) => m.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 flex flex-col group"
                  >
                    {/* Image frame */}
                    <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {/* Badges overlay */}
                      <div className="absolute top-3 right-3 flex flex-col gap-1">
                        <span className="bg-black/60 backdrop-blur-md text-white text-[9px] px-2.5 py-0.5 rounded-lg font-bold uppercase tracking-wider">
                          {item.category}
                        </span>
                        <span className="bg-[#C2A349]/95 text-white text-[9px] px-2.5 py-0.5 rounded-lg font-bold uppercase tracking-wider">
                          {item.grade === "grade-a" ? "فئة النخبة" : item.grade === "grade-b" ? "الفئة المتميزة" : "الفئة القياسية"}
                        </span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-sm leading-snug group-hover:text-[#C2A349] transition-colors">
                          {item.name}
                        </h4>
                        <span className="text-[10px] text-slate-450 font-bold block mt-1 uppercase tracking-wider">
                          تشطيبات معتمدة وصديقة للبيئة
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-3.5 border-t border-slate-100">
                        <div>
                          <span className="font-black text-base text-slate-800 font-mono block leading-none">
                            {item.price} د.إ
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold font-mono">لكل قدم مربع</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleCartItem(item)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                            isAdded
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-250 shadow-sm"
                              : "bg-slate-900 hover:bg-[#C2A349] text-white shadow-md hover:shadow-none"
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-4 h-4 stroke-[3]" />
                              تمت الإضافة
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              إضافة
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-slate-50 border border-dashed border-slate-200/80 rounded-3xl">
              <SlidersHorizontal className="w-8 h-8 text-slate-300 mb-2.5 animate-bounce" />
              <p className="text-sm font-bold text-slate-700">لا توجد عناصر مطابقة للفلاتر</p>
              <p className="text-xs text-slate-450 mt-1">حاول توسيع نطاق الأسعار أو اختيار جميع الخيارات</p>
            </div>
          )}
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
          السابق
        </button>
        <button
          type="button"
          onClick={onNext}
          className="px-8 py-3.5 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-[#C2A349]/15"
        >
          التالي: معاينة المقترح
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
