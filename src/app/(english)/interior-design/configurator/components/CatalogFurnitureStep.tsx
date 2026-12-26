"use client";

import { useState, useMemo } from "react";
import { CatalogItem, StepProps } from "./types";
import { Check, Plus, ShoppingCart, SlidersHorizontal, ArrowRight, ArrowLeft } from "lucide-react";

const FURNITURE_CATALOG: CatalogItem[] = [
  {
    id: "f-1",
    name: "L-Shaped Premium Sofa",
    category: "Sofas",
    price: 4500,
    grade: "grade-b",
    style: "modern",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-2",
    name: "Minimalist Fabric Sofa",
    category: "Sofas",
    price: 3200,
    grade: "grade-b",
    style: "minimal",
    image: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-3",
    name: "Luxury Velvet Sofa",
    category: "Sofas",
    price: 6200,
    grade: "grade-a",
    style: "luxury",
    image: "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-4",
    name: "Scandinavian Sectional",
    category: "Sofas",
    price: 5800,
    grade: "grade-b",
    style: "scandinavian",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-5",
    name: "Classic Leather Armchair",
    category: "Chairs",
    price: 1200,
    grade: "grade-b",
    style: "classic",
    image: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-6",
    name: "Luxury Lounge Chair",
    category: "Chairs",
    price: 2100,
    grade: "grade-a",
    style: "luxury",
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-7",
    name: "Minimalist Coffee Table",
    category: "Tables",
    price: 850,
    grade: "grade-b",
    style: "minimal",
    image: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-8",
    name: "Marble Top Dining Table",
    category: "Tables",
    price: 3800,
    grade: "grade-a",
    style: "luxury",
    image: "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-9",
    name: "Solid Oak Bed Frame",
    category: "Beds",
    price: 4100,
    grade: "grade-b",
    style: "scandinavian",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-10",
    name: "Designer Brass Pendant",
    category: "Lighting",
    price: 950,
    grade: "grade-b",
    style: "modern",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "f-11",
    name: "Industrial Chandelier",
    category: "Lighting",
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
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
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
      const matchCat = selectedCategory === "All" || item.category === selectedCategory;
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
          <h2 className="text-2xl font-black font-figtree tracking-tight text-slate-800">Catalog - Furniture</h2>
          <p className="text-slate-550 text-sm">
            Select loose furniture fittings to include in your design estimate layout.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#C2A349]/15 border border-[#C2A349]/25 px-4.5 py-2.5 rounded-2xl text-[#8c7430] text-sm font-bold shadow-sm shrink-0">
          <ShoppingCart className="w-4.5 h-4.5 text-[#C2A349]" />
          <span>{formData.selectedFurniture.length} Items (AED {cartTotal.toLocaleString()})</span>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-8">
        {/* Left Side: Filter Panel */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 space-y-6 self-start shadow-sm">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">
              Filters
            </h4>
          </div>

          {/* Category Filter */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {["All", "Sofas", "Chairs", "Tables", "Beds", "Lighting"].map((cat) => (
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
              Aesthetic Style
            </label>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white cursor-pointer hover:border-slate-350 focus:border-[#C2A349] outline-none"
            >
              <option value="All">All Styles</option>
              <option value="modern">Modern</option>
              <option value="minimal">Minimalist</option>
              <option value="luxury">Luxury</option>
              <option value="scandinavian">Scandinavian</option>
              <option value="classic">Classic</option>
              <option value="industrial">Industrial</option>
            </select>
          </div>

          {/* Grade Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Quality Grade
            </label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white cursor-pointer hover:border-slate-350 focus:border-[#C2A349] outline-none"
            >
              <option value="All">All Grades</option>
              <option value="grade-a">Grade A - Elite</option>
              <option value="grade-b">Grade B - Premium</option>
              <option value="grade-c">Grade C - Standard</option>
            </select>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-widest">
              <span>Max Price</span>
              <span className="font-bold font-mono text-[#b0923e]">AED {maxPrice.toLocaleString()}</span>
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
                      <div className="absolute top-3 left-3 flex flex-col gap-1">
                        <span className="bg-black/60 backdrop-blur-md text-white text-[9px] px-2.5 py-0.5 rounded-lg font-bold uppercase tracking-wider">
                          {item.category}
                        </span>
                        <span className="bg-[#C2A349]/95 text-white text-[9px] px-2.5 py-0.5 rounded-lg font-bold uppercase tracking-wider">
                          {item.grade.replace("grade-", "Grade ")}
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
                          Aesthetic: {item.style}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-3.5 border-t border-slate-100">
                        <span className="font-black text-base text-slate-800 font-mono">
                          AED {item.price.toLocaleString()}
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
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              Add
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
              <p className="text-sm font-bold text-slate-700">No items match filters</p>
              <p className="text-xs text-slate-450 mt-1">Try broadening your pricing scale or choosing all options</p>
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
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="px-8 py-3.5 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-[#C2A349]/15"
        >
          Next: Catalog Materials
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
