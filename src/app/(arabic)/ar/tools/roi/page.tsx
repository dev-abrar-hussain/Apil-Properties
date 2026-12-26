"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  DollarSign,
  TrendingUp,
  PieChart,
  Share2,
  Target,
  Zap,
  RefreshCw,
} from "lucide-react";
import { calculateROI } from "@/utils/tools/roiCalculations";
import { Projection } from "@/utils/tools/projectionCalculations";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import ROICalculatorSchemas from "@/components/apil-ui/structured-data/ROICalculatorSchemas";

interface FormData {
  purchasePrice: number;
  downPayment: number;
  interestRate: number;
  loanTerm: number;
  monthlyRent: number;
  annualRentIncrease: number;
  serviceCharges: number;
  propertyAppreciation: number;
  financingType: "mortgage" | "cash";
  rentIncomeType: "rent" | "own";
  projectionYears: number;
}

export default function ROISimulatorPage() {
  const [activeTab, setActiveTab] = useState("simulator");
  const [isCalculating, setIsCalculating] = useState(false);
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "الرئيسية", href: "/ar" },
    { label: "الإمارات", href: "/ar/uae" },
    { label: "أدوات العقارات", href: "/ar/tools" },
    { label: "حاسبة العائد", href: "/ar/tools/roi" },
  ];

  // Form state - Set initial values to match your example
  const [formData, setFormData] = useState<FormData>({
    purchasePrice: 2000000,
    downPayment: 20,
    interestRate: 4.5,
    loanTerm: 25,
    monthlyRent: 8000,
    annualRentIncrease: 5,
    serviceCharges: 1200,
    propertyAppreciation: 7,
    financingType: "cash",
    rentIncomeType: "rent",
    projectionYears: 25,
  });

  // Local input state for empty values
  const [inputValues, setInputValues] = useState<{ [key: string]: string }>({
    purchasePrice: "2000000",
    downPayment: "20",
    interestRate: "4.5",
    loanTerm: "25",
    monthlyRent: "8000",
    annualRentIncrease: "5",
    serviceCharges: "1200",
    propertyAppreciation: "7",
    projectionYears: "25",
  });

  // Results state
  const [results, setResults] = useState({
    monthlyMortgage: 0,
    netCashFlow: 0,
    capRate: 0,
    cashOnCash: 0,
    irr: 0,
    grossYield: 0,
    netYield: 0,
  });

  const [projections, setProjections] = useState<Projection[]>([]);

  // Recalculate after inputs settle and cancel stale calculations.
  useEffect(() => {
    const loadingTimeout = window.setTimeout(() => {
      setIsCalculating(true);
    }, 0);
    const calculationTimeout = window.setTimeout(() => {
      const { results: newResults, projections: newProjections } =
        calculateROI(formData);

      setResults(newResults);
      setProjections(newProjections);
      setIsCalculating(false);
    }, 500);

    return () => {
      window.clearTimeout(loadingTimeout);
      window.clearTimeout(calculationTimeout);
    };
  }, [formData]);

  const handleInputChange = (field: string, value: string) => {
    setInputValues((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (value === "" || value === "-" || value === ".") {
      return;
    }

    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      setFormData((prev) => ({
        ...prev,
        [field]: numValue,
      }));
    }
  };

  const handleInputBlur = (field: string, value: string) => {
    if (value === "" || value === "-" || value === ".") {
      setInputValues((prev) => ({
        ...prev,
        [field]: formData[field as keyof FormData].toString(),
      }));
    }
  };

  const quickPresets = [
    { label: "شقة", price: 1500000, rent: 6000 },
    { label: "فيلا", price: 3500000, rent: 15000 },
    { label: "تاون هاوس", price: 2200000, rent: 9000 },
    { label: "بنتهاوس", price: 4000000, rent: 18000 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <ROICalculatorSchemas locale="ar" />
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="roi-calculator-breadcrumb-schema"
        schemaUrl={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/roi-calculator`}
      />
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/ar/tools"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
                العودة إلى الأدوات
              </Link>
              <div className="w-px h-6 bg-gray-300" />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    محاكي العائد على الاستثمار والتدفق النقدي
                  </h1>
                  <p className="text-sm text-gray-600">
                    توقعات مالية ديناميكية مع تحليلات تفصيلية
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Input Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">
                  معايير الحساب
                </h2>
                <button
                  onClick={calculateROI}
                  disabled={isCalculating}
                  className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isCalculating ? "animate-spin" : ""}`}
                  />
                  إعادة الحساب
                </button>
              </div>

              {/* Quick Presets */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  نماذج سريعة
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {quickPresets.map((preset, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          purchasePrice: preset.price,
                          monthlyRent: preset.rent,
                        }));
                        setInputValues((prev) => ({
                          ...prev,
                          purchasePrice: preset.price.toString(),
                          monthlyRent: preset.rent.toString(),
                        }));
                      }}
                      className="text-xs p-2 border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-right"
                    >
                      <div className="font-medium">{preset.label}</div>
                      <div className="text-gray-600">
                        {preset.price.toLocaleString()} د.إ
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Property Details */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    سعر الشراء (د.إ)
                  </label>
                  <input
                    type="number"
                    value={inputValues.purchasePrice}
                    onChange={(e) =>
                      handleInputChange("purchasePrice", e.target.value)
                    }
                    onBlur={(e) =>
                      handleInputBlur("purchasePrice", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {/* Rent Income Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    استخدام العقار
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          rentIncomeType: "rent",
                        }))
                      }
                      className={`py-2 px-3 text-sm rounded-lg border transition-colors ${
                        formData.rentIncomeType === "rent"
                          ? "bg-blue-500 text-white border-blue-500"
                          : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      تأجير استثماري
                    </button>
                    <button
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          rentIncomeType: "own",
                        }))
                      }
                      className={`py-2 px-3 text-sm rounded-lg border transition-colors ${
                        formData.rentIncomeType === "own"
                          ? "bg-blue-500 text-white border-blue-500"
                          : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      سكن شخصي
                    </button>
                  </div>
                </div>

                {formData.rentIncomeType === "rent" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        الإيجار الشهري المتوقع (د.إ)
                      </label>
                      <input
                        type="number"
                        value={inputValues.monthlyRent}
                        onChange={(e) =>
                          handleInputChange("monthlyRent", e.target.value)
                        }
                        onBlur={(e) =>
                          handleInputBlur("monthlyRent", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        الزيادة السنوية في الإيجار (٪)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={inputValues.annualRentIncrease}
                        onChange={(e) =>
                          handleInputChange(
                            "annualRentIncrease",
                            e.target.value,
                          )
                        }
                        onBlur={(e) =>
                          handleInputBlur("annualRentIncrease", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </>
                )}

                {/* Financing Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    نوع التمويل
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          financingType: "mortgage",
                        }))
                      }
                      className={`py-2 px-3 text-sm rounded-lg border transition-colors ${
                        formData.financingType === "mortgage"
                          ? "bg-blue-500 text-white border-blue-500"
                          : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      رهن عقاري
                    </button>
                    <button
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          financingType: "cash",
                        }))
                      }
                      className={`py-2 px-3 text-sm rounded-lg border transition-colors ${
                        formData.financingType === "cash"
                          ? "bg-blue-500 text-white border-blue-500"
                          : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      شراء نقدي
                    </button>
                  </div>
                </div>

                {formData.financingType === "mortgage" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          الدفعة المقدمة (٪)
                        </label>
                        <input
                          type="number"
                          value={inputValues.downPayment}
                          onChange={(e) =>
                            handleInputChange("downPayment", e.target.value)
                          }
                          onBlur={(e) =>
                            handleInputBlur("downPayment", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          معدل الفائدة (٪)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={inputValues.interestRate}
                          onChange={(e) =>
                            handleInputChange("interestRate", e.target.value)
                          }
                          onBlur={(e) =>
                            handleInputBlur("interestRate", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        مدة القرض (سنوات)
                      </label>
                      <input
                        type="number"
                        value={inputValues.loanTerm}
                        onChange={(e) =>
                          handleInputChange("loanTerm", e.target.value)
                        }
                        onBlur={(e) =>
                          handleInputBlur("loanTerm", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </>
                )}

                {/* Service Charges Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رسوم الخدمات والصيانة (د.إ/شهرياً)
                  </label>
                  <input
                    type="number"
                    value={inputValues.serviceCharges}
                    onChange={(e) =>
                      handleInputChange("serviceCharges", e.target.value)
                    }
                    onBlur={(e) =>
                      handleInputBlur("serviceCharges", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    نسبة النمو السنوي للعقار (٪)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={inputValues.propertyAppreciation}
                    onChange={(e) =>
                      handleInputChange("propertyAppreciation", e.target.value)
                    }
                    onBlur={(e) =>
                      handleInputBlur("propertyAppreciation", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {/* Dynamic Projection Years - Input Box */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    فترة التوقعات (سنوات)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={inputValues.projectionYears}
                    onChange={(e) =>
                      handleInputChange("projectionYears", e.target.value)
                    }
                    onBlur={(e) =>
                      handleInputBlur("projectionYears", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="أدخل عدد السنوات"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Results Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-600">
                    العائد على النقد المستثمر
                  </span>
                </div>
                <div className="text-xl font-bold text-gray-900">
                  {results.cashOnCash.toFixed(2)}%
                </div>
                <div className="text-xs text-gray-500">العائد السنوي</div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <PieChart className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-600">
                    معدل الرسملة (Cap Rate)
                  </span>
                </div>
                <div className="text-xl font-bold text-gray-900">
                  {results.capRate.toFixed(2)}%
                </div>
                <div className="text-xs text-gray-500">صافي العائد</div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-orange-600" />
                  <span className="text-sm font-medium text-gray-600">
                    التدفق النقدي
                  </span>
                </div>
                <div className="text-xl font-bold text-gray-900">
                  {results.netCashFlow.toFixed(0)} د.إ
                </div>
                <div className="text-xs text-gray-500">شهرياً</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-8">
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px">
                  {["simulator", "projections", "breakdown"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-4 px-6 text-center font-medium text-sm border-b-2 transition-colors ${
                        activeTab === tab
                          ? "border-blue-500 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {tab === "simulator" && "المحاكي السريع"}
                      {tab === "projections" &&
                        `توقعات ${formData.projectionYears} سنة`}
                      {tab === "breakdown" && "تفاصيل التكاليف"}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === "simulator" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-gray-900 mb-4">
                        ملخص الاستثمار
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">سعر الشراء</span>
                            <span className="font-semibold">
                              {formData.purchasePrice.toLocaleString()} د.إ
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">الدفعة الأولى</span>
                            <span className="font-semibold">
                              {(
                                (formData.purchasePrice *
                                  (formData.financingType === "cash"
                                    ? 100
                                    : formData.downPayment)) /
                                100
                              ).toLocaleString()}{" "}
                              د.إ
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">
                              مبلغ التمويل / القرض
                            </span>
                            <span className="font-semibold">
                              {(
                                formData.purchasePrice -
                                (formData.purchasePrice *
                                  (formData.financingType === "cash"
                                    ? 100
                                    : formData.downPayment)) /
                                  100
                              ).toLocaleString()}{" "}
                              د.إ
                            </span>
                          </div>
                        </div>
                        <div className="space-y-4 text-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">
                              القسط الشهري للرهن العقاري
                            </span>
                            <span className="font-semibold">
                              {results.monthlyMortgage.toFixed(0)} د.إ
                            </span>
                          </div>
                          {formData.rentIncomeType === "rent" && (
                            <>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-600">
                                  العائد الإجمالي
                                </span>
                                <span className="font-semibold">
                                  {results.grossYield.toFixed(1)}%
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-600">
                                  صافي العائد
                                </span>
                                <span className="font-semibold">
                                  {results.netYield.toFixed(1)}%
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "projections" && (
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-base font-bold text-gray-900">
                        توقعات على مدى {formData.projectionYears} سنة
                      </h3>
                      <div className="text-sm text-gray-600">
                        بناءً على معايير الإدخال الحالية
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-right py-3 font-medium text-gray-600 text-sm">
                              السنة
                            </th>
                            <th className="text-right py-3 font-medium text-gray-600 text-sm">
                              قيمة العقار
                            </th>
                            {formData.rentIncomeType === "rent" && (
                              <>
                                <th className="text-right py-3 font-medium text-gray-600 text-sm">
                                  الإيجار السنوي
                                </th>
                                <th className="text-right py-3 font-medium text-gray-600 text-sm">
                                  صافي الدخل التشغيلي (NOI)
                                </th>
                                <th className="text-right py-3 font-medium text-gray-600 text-sm">
                                  معدل الرسملة
                                </th>
                              </>
                            )}
                            <th className="text-right py-3 font-medium text-gray-600 text-sm">
                              حقوق الملكية
                            </th>
                            <th className="text-right py-3 font-medium text-gray-600 text-sm">
                              إجمالي العائد
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {projections.map((projection) => (
                            <tr
                              key={projection.year}
                              className="border-b border-gray-100 text-sm hover:bg-gray-50"
                            >
                              <td className="py-3 text-gray-900 font-medium">
                                {projection.year}
                              </td>
                              <td className="py-3 text-right">
                                {projection.propertyValue
                                  .toFixed(0)
                                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}{" "}
                                د.إ
                              </td>
                              {formData.rentIncomeType === "rent" && (
                                <>
                                  <td className="py-3 text-right">
                                    {projection.annualRent
                                      .toFixed(0)
                                      .replace(
                                        /\B(?=(\d{3})+(?!\d))/g,
                                        ",",
                                      )}{" "}
                                    د.إ
                                  </td>
                                  <td className="py-3 text-right">
                                    {projection.noi
                                      .toFixed(0)
                                      .replace(
                                        /\B(?=(\d{3})+(?!\d))/g,
                                        ",",
                                      )}{" "}
                                    د.إ
                                  </td>
                                  <td className="py-3 text-right">
                                    {projection.capRate.toFixed(1)}%
                                  </td>
                                </>
                              )}
                              <td className="py-3 text-right font-medium text-green-600">
                                {projection.equity
                                  .toFixed(0)
                                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}{" "}
                                د.إ
                              </td>
                              <td className="py-3 text-right font-medium text-blue-600">
                                {projection.totalReturn.toFixed(1)}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-4 text-xs text-gray-500">
                      <p>
                        <strong>ملاحظة:</strong> تشمل التوقعات نمو قيمة العقار،
                        وزيادة الإيجار، وسداد القرض حيثما ينطبق. يشمل إجمالي
                        العائد كلاً من نمو قيمة العقار والتدفقات النقدية
                        التراكمية.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === "breakdown" && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      تفاصيل التكاليف الشهرية
                    </h3>
                    <div className="space-y-4">
                      {formData.rentIncomeType === "rent" && (
                        <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                          <span className="text-gray-700">
                            الدخل الإيجاري الشهري
                          </span>
                          <span className="font-semibold text-green-600">
                            {formData.monthlyRent.toLocaleString()} د.إ
                          </span>
                        </div>
                      )}

                      <div className="space-y-2">
                        <h4 className="font-medium text-gray-700">المصروفات</h4>

                        {formData.financingType === "mortgage" && (
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">
                              دفعة الرهن العقاري
                            </span>
                            <span className="text-red-600">
                              -{results.monthlyMortgage.toFixed(0)} د.إ
                            </span>
                          </div>
                        )}

                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">
                            رسوم الخدمات والصيانة
                          </span>
                          <span className="text-red-600">
                            -{formData.serviceCharges} د.إ
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border-t">
                        <span className="font-semibold text-gray-900">
                          صافي التدفق النقدي الشهري
                        </span>
                        <span
                          className={`font-bold text-lg ${
                            results.netCashFlow >= 0
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {results.netCashFlow >= 0 ? "+" : ""}
                          {results.netCashFlow.toFixed(0)} د.إ
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
                <div className="flex items-center gap-3 mb-3">
                  <Zap className="w-6 h-6 text-blue-600" />
                  <h3 className="font-semibold text-gray-900 text-sm">
                    تحليل سريع
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mb-4">
                  احصل على رؤى فورية حول إمكانات هذا العقار الاستثمارية مقارنة
                  بمتوسطات السوق.
                </p>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
                <div className="flex items-center gap-3 mb-3">
                  <Target className="w-6 h-6 text-green-600" />
                  <h3 className="font-semibold text-gray-900 text-sm">
                    تحديد الأهداف
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mb-4">
                  حدد أهدافك الاستثمارية واكتشف مدى توافق هذا العقار مع خططك
                  المالية.
                </p>
              </div>

              <div className="bg-purple-50 rounded-2xl p-6 border border-purple-200">
                <div className="flex items-center gap-3 mb-3">
                  <Share2 className="w-6 h-6 text-purple-600" />
                  <h3 className="font-semibold text-gray-900 text-sm">
                    مشاركة التقرير
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mb-4">
                  شارك هذا التحليل المفصل مع شركائك أو مستشاريك أو وكيلك
                  العقاري.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
