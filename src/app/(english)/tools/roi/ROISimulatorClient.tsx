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
    { label: "Home", href: "/" },
    { label: "UAE", href: "/uae" },
    { label: "Property Tools", href: "/tools" },
    { label: "ROI Calculator", href: "/tools/roi" },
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
    { label: "Apartment", price: 1500000, rent: 6000 },
    { label: "Villa", price: 3500000, rent: 15000 },
    { label: "Townhouse", price: 2200000, rent: 9000 },
    { label: "Penthouse", price: 4000000, rent: 18000 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="roi-calculator-breadcrumb-schema"
        schemaUrl="https://www.apilproperties.com/roi-calculator"
      />
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/tools"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Tools
              </Link>
              <div className="w-px h-6 bg-gray-300" />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    ROI & Cash-Flow Simulator
                  </h1>
                  <p className="text-sm text-gray-600">
                    Dynamic projections with detailed analysis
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
                  Input Parameters
                </h2>
                <button
                  onClick={calculateROI}
                  disabled={isCalculating}
                  className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isCalculating ? "animate-spin" : ""}`}
                  />
                  Recalculate
                </button>
              </div>

              {/* Quick Presets */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Quick Presets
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
                      className="text-xs p-2 border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-left"
                    >
                      <div className="font-medium">{preset.label}</div>
                      <div className="text-gray-600">
                        AED {preset.price.toLocaleString()}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Property Details */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Purchase Price (AED)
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
                    Property Usage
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
                      Rent Income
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
                      Own Use
                    </button>
                  </div>
                </div>

                {formData.rentIncomeType === "rent" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Monthly Rent (AED)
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
                        Annual Rent Increase (%)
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
                    Financing Type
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
                      Mortgage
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
                      Cash Purchase
                    </button>
                  </div>
                </div>

                {formData.financingType === "mortgage" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Down Payment (%)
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
                          Interest Rate (%)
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
                        Loan Term (years)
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
                    Service Charges (AED/month)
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
                    Property Appreciation (%)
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
                    Projection Years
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
                    placeholder="Enter number of years"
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
                    Cash on Cash
                  </span>
                </div>
                <div className="text-xl font-bold text-gray-900">
                  {results.cashOnCash.toFixed(2)}%
                </div>
                <div className="text-xs text-gray-500">Annual Return</div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <PieChart className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-600">
                    Cap Rate
                  </span>
                </div>
                <div className="text-xl font-bold text-gray-900">
                  {results.capRate.toFixed(2)}%
                </div>
                <div className="text-xs text-gray-500">Net Yield</div>
              </div>

              {/* <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-medium text-gray-600">IRR</span>
                </div>
                <div className="text-xl font-bold text-gray-900">
                  {results.irr.toFixed(2)}%
                </div>
                <div className="text-xs text-gray-500">Total Return</div>
              </div> */}

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-orange-600" />
                  <span className="text-sm font-medium text-gray-600">
                    Cash Flow
                  </span>
                </div>
                <div className="text-xl font-bold text-gray-900">
                  AED {results.netCashFlow.toFixed(0)}
                </div>
                <div className="text-xs text-gray-500">Monthly</div>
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
                      {tab === "simulator" && "Quick Simulator"}
                      {tab === "projections" &&
                        `${formData.projectionYears}-Year Projections`}
                      {tab === "breakdown" && "Cost Breakdown"}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === "simulator" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-gray-900 mb-4">
                        Investment Summary
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">
                              Purchase Price
                            </span>
                            <span className="font-semibold">
                              AED {formData.purchasePrice.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Down Payment</span>
                            <span className="font-semibold">
                              AED{" "}
                              {(
                                (formData.purchasePrice *
                                  (formData.financingType === "cash"
                                    ? 100
                                    : formData.downPayment)) /
                                100
                              ).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Loan Amount</span>
                            <span className="font-semibold">
                              AED{" "}
                              {(
                                formData.purchasePrice -
                                (formData.purchasePrice *
                                  (formData.financingType === "cash"
                                    ? 100
                                    : formData.downPayment)) /
                                  100
                              ).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-4 text-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">
                              Monthly Mortgage
                            </span>
                            <span className="font-semibold">
                              AED {results.monthlyMortgage.toFixed(0)}
                            </span>
                          </div>
                          {formData.rentIncomeType === "rent" && (
                            <>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-600">
                                  Gross Yield
                                </span>
                                <span className="font-semibold">
                                  {results.grossYield.toFixed(1)}%
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-600">Net Yield</span>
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
                        {formData.projectionYears}-Year Projections
                      </h3>
                      <div className="text-sm text-gray-600">
                        Based on current input parameters
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 font-medium text-gray-600 text-sm">
                              Year
                            </th>
                            <th className="text-right py-3 font-medium text-gray-600 text-sm">
                              Property Value
                            </th>
                            {formData.rentIncomeType === "rent" && (
                              <>
                                <th className="text-right py-3 font-medium text-gray-600 text-sm">
                                  Annual Rent
                                </th>
                                <th className="text-right py-3 font-medium text-gray-600 text-sm">
                                  NOI
                                </th>
                                <th className="text-right py-3 font-medium text-gray-600 text-sm">
                                  Cap Rate
                                </th>
                              </>
                            )}
                            <th className="text-right py-3 font-medium text-gray-600 text-sm">
                              Equity
                            </th>
                            <th className="text-right py-3 font-medium text-gray-600 text-sm">
                              Total Return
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
                                AED{" "}
                                {projection.propertyValue
                                  .toFixed(0)
                                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                              </td>
                              {formData.rentIncomeType === "rent" && (
                                <>
                                  <td className="py-3 text-right">
                                    AED{" "}
                                    {projection.annualRent
                                      .toFixed(0)
                                      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                  </td>
                                  <td className="py-3 text-right">
                                    AED{" "}
                                    {projection.noi
                                      .toFixed(0)
                                      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                  </td>
                                  <td className="py-3 text-right">
                                    {projection.capRate.toFixed(1)}%
                                  </td>
                                </>
                              )}
                              <td className="py-3 text-right font-medium text-green-600">
                                AED{" "}
                                {projection.equity
                                  .toFixed(0)
                                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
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
                        <strong>Note:</strong> Projections include property
                        appreciation, rent increases, and loan paydown where
                        applicable. Total Return includes both property value
                        appreciation and cumulative cash flow.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === "breakdown" && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      Monthly Cost Breakdown
                    </h3>
                    <div className="space-y-4">
                      {formData.rentIncomeType === "rent" && (
                        <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                          <span className="text-gray-700">
                            Monthly Rental Income
                          </span>
                          <span className="font-semibold text-green-600">
                            AED {formData.monthlyRent.toLocaleString()}
                          </span>
                        </div>
                      )}

                      <div className="space-y-2">
                        <h4 className="font-medium text-gray-700">Expenses</h4>

                        {formData.financingType === "mortgage" && (
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">
                              Mortgage Payment
                            </span>
                            <span className="text-red-600">
                              -AED {results.monthlyMortgage.toFixed(0)}
                            </span>
                          </div>
                        )}

                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Service Charges</span>
                          <span className="text-red-600">
                            -AED {formData.serviceCharges}
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border-t">
                        <span className="font-semibold text-gray-900">
                          Net Monthly Cash Flow
                        </span>
                        <span
                          className={`font-bold text-lg ${
                            results.netCashFlow >= 0
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {results.netCashFlow >= 0 ? "+" : ""}AED{" "}
                          {results.netCashFlow.toFixed(0)}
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
                    Quick Analysis
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mb-4">
                  Get instant insights on this property&#39;s investment
                  potential compared to market averages.
                </p>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
                <div className="flex items-center gap-3 mb-3">
                  <Target className="w-6 h-6 text-green-600" />
                  <h3 className="font-semibold text-gray-900 text-sm">
                    Set Goals
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mb-4">
                  Define your investment targets and see how this property
                  aligns with your financial goals.
                </p>
              </div>

              <div className="bg-purple-50 rounded-2xl p-6 border border-purple-200">
                <div className="flex items-center gap-3 mb-3">
                  <Share2 className="w-6 h-6 text-purple-600" />
                  <h3 className="font-semibold text-gray-900 text-sm">
                    Share Report
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mb-4">
                  Share this detailed analysis with your partners, advisors, or
                  real estate agent.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
