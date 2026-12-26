"use client";

import { useState } from "react";
// import LeadForm from "@/ar_components/inquiry/LeadForm";
import ButtonCta from "@/ar_components/inquiry/popups/ButtonCta";
import t from "@/utils/translate";
import { formatArabicPrice, formatArabicNumber } from "@/utils/arabicFormat";

interface CalculatorProps {
  purchasePrice: number;
  status: string;
}

export default function Calculator({
  purchasePrice: initialPrice,
  status,
}: CalculatorProps) {
  const [purchasePrice, setPurchasePrice] = useState(initialPrice);
  const [downPayment, setDownPayment] = useState(initialPrice * 0.15);
  const [loanPeriod, setLoanPeriod] = useState(20);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tab, setTab] = useState("");

  // Function to calculate down payment based on tab and property status
  const calculateDownPayment = (
    selectedTab: string,
    price: number,
    propertyStatus: string,
  ) => {
    let newDownPayment = 0;

    if (selectedTab === "uae-nationals") {
      newDownPayment =
        propertyStatus.toLowerCase() === "ready" ? price * 0.15 : price * 0.5;
    } else if (selectedTab === "uae-residents") {
      newDownPayment =
        propertyStatus.toLowerCase() === "ready" ? price * 0.2 : price * 0.5;
    } else if (selectedTab === "non-residents") {
      newDownPayment =
        propertyStatus.toLowerCase() === "ready" ? price * 0.4 : price * 0.5;
    }

    setDownPayment(newDownPayment);
  };

  // Handle tab change and recalculate down payment
  const handleTabChange = (selectedTab: string) => {
    setTab(selectedTab);
    calculateDownPayment(selectedTab, purchasePrice, status);
  };

  const interestRate = 4.25;
  const loanAmount = purchasePrice - downPayment;
  const monthlyInterestRate = interestRate / 100 / 12;
  const numberOfPayments = loanPeriod * 12;
  const monthlyPayment = (
    (loanAmount *
      (monthlyInterestRate *
        Math.pow(1 + monthlyInterestRate, numberOfPayments))) /
    (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1)
  ).toFixed(2);

  // Upfront cost calculator
  const realEstateAgencyFee =
    status === "Offplan" ? 0 : Number(((purchasePrice * 2.1) / 100).toFixed(2));
  const dldFee = Number(((purchasePrice * 4) / 100).toFixed(2));
  const registrationTrusteeFee = purchasePrice >= 500000 ? 4200 : 2100;
  const totalUpfrontCosts = (
    Number(purchasePrice) +
    realEstateAgencyFee +
    dldFee +
    Number(registrationTrusteeFee)
  ).toFixed(2);

  return (
    <div className="">
      <div className="flex flex-wrap justify-between py-5">
        {/* Left Section */}
        <div className="w-full lg:w-[70%] p-[30px] shadow-md bg-[#fff] rounded-t-[20px] lg:rounded-r-[20px] lg:rounded-l-none">
          {/* Purchase Price Section */}
          <div className="mb-6">
            <label className="block text-black text-base mb-2">
              {t("mortgage.purchase_price_label")}
            </label>
            <div className="text-[22px] leading-[28px] font-semibold mb-2">
              {formatArabicPrice(purchasePrice)}
            </div>
            <input
              type="range"
              min="300000"
              max="50000000"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(Number(e.target.value))}
              className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer range-input"
              style={{
                background: `linear-gradient(to left, #113564 ${
                  (purchasePrice / 50000000) * 100
                }%, #DDDDDD ${(purchasePrice / 50000000) * 100}%)`,
              }}
            />
            <div className="flex justify-between text-base text-[#999999] mt-2">
              <span>{formatArabicPrice(300000)}</span>
              <span>{formatArabicPrice(50000000)}</span>
            </div>
          </div>

          {/* Tabs Section */}
          <div className="mb-6 flex rounded-full overflow-hidden border border-[#DDDDDD]">
            {["uae-nationals", "uae-residents", "non-residents"].map((item) => (
              <button
                key={item}
                onClick={() => handleTabChange(item)}
                className={`flex-1 py-2 text-sm font-medium transition ${
                  tab === item
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {item === "uae-nationals" && "مواطني الإمارات"}
                {item === "uae-residents" && "مقيمي الإمارات"}
                {item === "non-residents" && "غير المقيمين"}
              </button>
            ))}
          </div>

          {/* Down Payment Section */}
          <div className="mb-6">
            <label className="block text-black text-base mb-2">
              {t("mortgage.down_payment_label")}
            </label>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[22px] leading-[28px] font-semibold mb-2">
                {formatArabicPrice(downPayment)}
              </span>
              <span className="text-[22px] leading-[28px] font-semibold">
                %{formatArabicNumber(((downPayment / (purchasePrice || 1)) * 100).toFixed(1), 1)}
              </span>
            </div>
            <input
              type="range"
              min="100000"
              max="50000000"
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer range-input"
              style={{
                background: `linear-gradient(to left, #113564 ${
                  (downPayment / 50000000) * 100
                }%, #DDDDDD ${(downPayment / 50000000) * 100}%)`,
              }}
            />
            <div className="flex justify-between text-base text-[#999999] mt-2">
              <span>{formatArabicPrice(100000)}</span>
              <span>{formatArabicPrice(50000000)}</span>
            </div>
          </div>

          {/* Loan Period Section */}
          <div>
            <label className="block text-black text-base mb-2">
              {t("mortgage.loan_period_label")} (سنوات)
            </label>
            <div className="text-[22px] leading-[28px] font-semibold mb-2">
              {formatArabicNumber(loanPeriod)}
            </div>
            <input
              type="range"
              min="3"
              max="30"
              value={loanPeriod}
              onChange={(e) => setLoanPeriod(Number(e.target.value))}
              className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer range-input"
              style={{
                background: `linear-gradient(to left, #113564 ${
                  ((loanPeriod - 3) / 27) * 100
                }%, #DDDDDD ${((loanPeriod - 3) / 27) * 100}%)`,
              }}
            />
            <div className="flex justify-between text-base text-[#999999] mt-2">
              <span>{formatArabicNumber(3)} سنوات</span>
              <span>{formatArabicNumber(30)} سنة</span>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="w-full lg:w-[30%] p-[30px] bg-[#0D183C] rounded-b-[20px] lg:rounded-l-[20px] lg:rounded-r-none text-white flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold mb-4">
              {t("mortgage.principal_interest_title")}
            </h2>
            <p className="text-[28px] font-semibold mb-6">
              {formatArabicPrice(monthlyPayment)}
            </p>
          </div>
          <div>
            <div className="text-base mb-2">
              <div className="flex justify-between mb-2">
                <span>{t("mortgage.home_price_label")}</span>
                <span>{formatArabicPrice(purchasePrice)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>{t("mortgage.down_payment_label")}</span>
                <span>{formatArabicPrice(downPayment)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>{t("mortgage.interest_label")}</span>
                <span>%{formatArabicNumber(interestRate, 2)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t("mortgage.loan_period_label")}</span>
                <span>{formatArabicNumber(loanPeriod)} {t("mortgage.years_label")}</span>
              </div>
            </div>

            {/* <LeadForm
              btn_text={t("mortgage.get_mortgage_quote")}
              btn_class="w-full hover:bg-transparent text-white py-2 mt-4 rounded-md border border-primary bg-primary hover:border-white"
            /> */}
            <ButtonCta btn_text={t("mortgage.get_mortgage_quote")}
                form_title="احصل على الأسعار الحالية والتوافر الآن" 
                source={"mortgage"} />
          </div>
        </div>
      </div>

      {/* Modal Section */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 px-4 z-50">
          <div className="bg-white w-full max-w-[90%] sm:max-w-[400px] p-5 rounded-lg shadow-lg relative">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-secondary border rounded-full w-7 h-7 flex items-center justify-center"
              onClick={() => setIsModalOpen(false)}
            >
              &#x2715;
            </button>
            <h2 className="text-[18px] sm:text-[20px] leading-6 font-bold mb-4 text-center">
              {t("mortgage.upfront_costs_title")}
            </h2>
            <ul className="mb-4 text-[14px] sm:text-[15px] leading-5">
              <li className="flex justify-between mb-2">
                <span>{t("mortgage.sale_price_label")}</span>
                <span>{formatArabicPrice(purchasePrice)}</span>
              </li>
              <li className="flex justify-between mb-2">
                <span>{t("mortgage.agency_fee_label")}</span>
                <span>{formatArabicPrice(realEstateAgencyFee)}</span>
              </li>
              <li className="flex justify-between mb-2">
                <span>{t("mortgage.dld_fee_label")}</span>
                <span>{formatArabicPrice(dldFee)}</span>
              </li>
              <li className="flex justify-between mb-2">
                <span>{t("mortgage.trustee_fee_label")}</span>
                <span>
                  {formatArabicPrice(registrationTrusteeFee)}
                </span>
              </li>
              <li className="flex justify-between font-bold border-t pt-2">
                <span>{t("mortgage.total_upfront_costs_label")}</span>
                <span>{formatArabicPrice(totalUpfrontCosts)}</span>
              </li>
            </ul>

            <div className="bg-[#F6F9FF] p-3 rounded-md text-[12px] sm:text-[11px] leading-4">
              <p>
                {t("mortgage.upfront_costs_note")}
              </p>
            </div>
            <p className="text-[11px] sm:text-[11px] leading-4 pt-4 text-center">
              {t("mortgage.disclaimer")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
