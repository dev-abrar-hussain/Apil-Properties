"use client";

import { useState, useMemo } from "react";
import { CatalogItem, StepProps } from "./types";
import { Check, Plus, ShoppingCart, SlidersHorizontal, ArrowRight, ArrowLeft } from "lucide-react";

const FURNITURE_CATALOG: CatalogItem[] = [
  {
    id: "f-1",
    name: "كنبة زاوية فاخرة L-Shape",
    category: "كنب",
    price: 4500,
    grade: "grade-b",
    style: "modern",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-2",
    name: "كنبة قماشية بتصميم عصري وبسيط",
    category: "كنب",
    price: 3200,
    grade: "grade-b",
    style: "minimal",
    image: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-3",
    name: "كنبة مخملية فاخرة",
    category: "كنب",
    price: 6200,
    grade: "grade-a",
    style: "luxury",
    image: "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-4",
    name: "جلسة ركنية بتصميم إسكندنافي",
    category: "كنب",
    price: 5800,
    grade: "grade-b",
    style: "scandinavian",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-5",
    name: "كرسي جلد كلاسيكي بذراعين",
    category: "كراسي",
    price: 1200,
    grade: "grade-b",
    style: "classic",
    image: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-6",
    name: "كرسي استرخاء راقٍ ومريح",
    category: "كراسي",
    price: 2100,
    grade: "grade-a",
    style: "luxury",
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-7",
    name: "طاولة قهوة بسيطة وراقية",
    category: "طاولات",
    price: 850,
    grade: "grade-b",
    style: "minimal",
    image: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-8",
    name: "طاولة طعام بسطح رخامي طبيعي",
    category: "طاولات",
    price: 3800,
    grade: "grade-a",
    style: "luxury",
    image: "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-9",
    name: "هيكل سرير من خشب البلوط الصلب",
    category: "أسرّة",
    price: 4100,
    grade: "grade-b",
    style: "scandinavian",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-10",
    name: "إضاءة سقفية معلقة بتشطيب نحاسي",
    category: "إضاءة",
    price: 950,
    grade: "grade-b",
    style: "modern",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-11",
    name: "ثريا بتصميم صناعي حديث",
    category: "إضاءة",
    price: 1600,
    grade: "grade-b",
    style: "industrial",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80",
  },
];

export default function CatalogFurnitureStep({
  formData,
  onChange,
  onNext,
  onBack,
}: StepProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("الكل");
  const [selectedStyle, setSelectedStyle] = useState<string>("All");
  const [selectedGrade, setSelectedGrade] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(7000);

  const toggleCartItem = (item: CatalogItem) => {
    const exists = formData.selectedFurniture.some((f) => f.id === item.id);
    const updated = exists
      ? formData.selectedFurniture.filter((f) => f.id !== item.id)
      : [...formData.selectedFurniture, { ...item, qty: 1 }];
    onChange({ selectedFurniture: updated });
  };

  const filteredCatalog = useMemo(() => {
    return FURNITURE_CATALOG.filter((item) => {
      const matchCat = selectedCategory === "الكل" || item.category === selectedCategory;
      const matchStyle = selectedStyle === "All" || item.style === selectedStyle;
      const matchGrade = selectedGrade === "All" || item.grade === selectedGrade;
      const matchPrice = item.price <= maxPrice;
      return matchCat && matchStyle && matchGrade && matchPrice;
    });
  }, [selectedCategory, selectedStyle, selectedGrade, maxPrice]);

  const cartTotal = useMemo(() => {
    return formData.selectedFurniture.reduce((sum, item) => sum + item.price, 0);
  }, [formData.selectedFurniture]);

  return (
    <div className="space-y-8 animate-msgIn">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 border border-slate-100 p-5 rounded-3xl">
        <div className="space-y-1">
          <h2 className="text-2xl font-black font-figtree tracking-tight text-slate-800">كتالوج الأثاث</h2>
          <p className="text-slate-550 text-sm">
            حدد قطع الأثاث لإدراجها في خطة وتقدير التصميم الخاص بك.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#C2A349]/15 border border-[#C2A349]/25 px-4.5 py-2.5 rounded-2xl text-[#8c7430] text-sm font-bold shadow-sm shrink-0">
          <ShoppingCart className="w-4.5 h-4.5 text-[#C2A349]" />
          <span>{formData.selectedFurniture.length} قطع ({cartTotal.toLocaleString()} د.إ)</span>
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
              {["الكل", "كنب", "كراسي", "طاولات", "أسرّة", "إضاءة"].map((cat) => (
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

          {/* Style Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              النمط المعماري
            </label>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white cursor-pointer hover:border-slate-350 focus:border-[#C2A349] outline-none"
            >
              <option value="All">جميع الأنماط</option>
              <option value="modern">عصري</option>
              <option value="minimal">بسيط (مينيمال)</option>
              <option value="luxury">فاخر</option>
              <option value="scandinavian">إسكندنافي</option>
              <option value="classic">كلاسيكي</option>
              <option value="industrial">صناعي</option>
            </select>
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
              <span className="font-bold font-mono text-[#b0923e]">{maxPrice.toLocaleString()} د.إ</span>
            </div>
            <input
              type="range"
              min="850"
              max="7000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#C2A349] h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Right Side: Card Grid */}
        <div className="md:col-span-3">
          {filteredCatalog.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCatalog.map((item) => {
                const isAdded = formData.selectedFurniture.some((f) => f.id === item.id);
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
                        <span className="text-[10px] text-slate-450 uppercase tracking-wider font-bold block mt-1">
                          النمط: {item.style === "modern" ? "عصري" : item.style === "minimal" ? "بسيط" : item.style === "luxury" ? "فاخر" : item.style === "scandinavian" ? "إسكندنافي" : item.style === "classic" ? "كلاسيكي" : "صناعي"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-3.5 border-t border-slate-100">
                        <span className="font-black text-base text-slate-800 font-mono">
                          {item.price.toLocaleString()} د.إ
                        </span>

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
          التالي: كتالوج المواد
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
