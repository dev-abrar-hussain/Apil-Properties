"use client";

import { useState, useEffect } from "react";
import LeadForm from "../inquiry/LeadForm";

interface CalculatorProps {
  purchasePrice: number;
  status: string; 
  down_payment: number;
}

function calculateDownPayment(
  selectedTab: string,
  price: number,
  propertyStatus: string,
) {
  const isReady = propertyStatus.toLowerCase() === "ready";

  if (selectedTab === "uae-nationals") {
    return price * (isReady ? 0.15 : 0.5);
  }

  if (selectedTab === "uae-residents") {
    return price * (isReady ? 0.2 : 0.5);
  }

  if (selectedTab === "non-residents") {
    return price * (isReady ? 0.4 : 0.5);
  }

  return 0;
}

export default function Calculator({
  purchasePrice: initialPrice,
  status,
  down_payment,
}: CalculatorProps) {
  const [purchasePrice, setPurchasePrice] = useState(initialPrice);
  const [downPayment, setDownPayment] = useState(() =>
    calculateDownPayment("uae-nationals", initialPrice, status),
  );
  const [loanPeriod, setLoanPeriod] = useState(20);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tab, setTab] = useState("uae-nationals");
  const [selectedCurrency, setSelectedCurrency] = useState("AED"); // Default to AED
  const [exchangeRates, setExchangeRates] = useState<{ [key: string]: number }>(
    { AED: 1, USD: 1 },
  );

  // Fetch exchange rates
  const fetchExchangeRates = async () => {
    try {
      const response = await fetch(
        "https://v6.exchangerate-api.com/v6/4e0f31625f3a09586166d289/latest/AED",
      );
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      if (data && data.conversion_rates) {
        setExchangeRates({
          AED: 1,
          ...data.conversion_rates,
        });
      } else {
        throw new Error("Invalid data structure");
      }
    } catch (error) {
      console.error("Error fetching exchange rates:", error);
      setExchangeRates({ AED: 1, USD: 1 });
    }
  };

  useEffect(() => {
    fetchExchangeRates();
  }, []);

  // Handle tab change and recalculate down payment
  const handleTabChange = (selectedTab: string) => {
    setTab(selectedTab);
    setDownPayment(calculateDownPayment(selectedTab, purchasePrice, status));
  };

  const handlePurchasePriceChange = (price: number) => {
    setPurchasePrice(price);
    setDownPayment(calculateDownPayment(tab, price, status));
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
const effectivePurchasePrice =
  status === "Offplan"
    ? (purchasePrice * down_payment) / 100
    : purchasePrice;

const realEstateAgencyFee = Number(((effectivePurchasePrice * 2.1) / 100).toFixed(2));
const dldFee = Number(((purchasePrice * 4) / 100).toFixed(2));
const registrationTrusteeFee = effectivePurchasePrice >= 500000 ? 4200 : 2100;
const totalUpfrontCosts = (
  Number(effectivePurchasePrice) +
  realEstateAgencyFee +
  dldFee +
  Number(registrationTrusteeFee)
).toFixed(2);


  // Convert currency
  const convertCurrency = (amount: number) => {
    return (amount * (exchangeRates[selectedCurrency] || 1)).toLocaleString(
      undefined,
      { minimumFractionDigits: 2 },
    );
  };

  return (
    <div className="py-10">
      <div className="flex flex-wrap justify-between items-center w-full md:w-[70%]">
        {/* Left Section */}
        <div className="w-full md:w-[70%] mb-4 md:mb-0">
          <h2 className="text-[20px] md:text-[22px] leading-[28px] font-black text-black">
            Mortgage Calculator
          </h2>
          <p className="text-[14px] md:text-[16px]">
            Calculate and view the monthly mortgage
          </p>
        </div>

        {/* Right Section */}
        <div className="w-full md:w-auto flex justify-start md:justify-end items-center">
          <label
            htmlFor="currency-select"
            className="text-[15px] leading-5 text-[#0D183C] pr-4"
          >
            Payout Currency
          </label>
          <select
            id="currency-select"
            value={selectedCurrency}
            onChange={(e) => setSelectedCurrency(e.target.value)}
            className="text-[#0D183C] text-[15px] leading-[19px] w-[100px] md:w-20 text-center h-11 border border-[#DDDDDD] rounded-md hover:border-primary hover:text-primary"
          >
            <option>AED</option>
            <option>USD</option>
            <option>PKR</option>
            <option>INR</option>
          </select>
        </div>
      </div>
      <div className="flex flex-wrap justify-between py-5">
        {/* Left Section */}
        <div className="w-full lg:w-[70%] p-[30px] bg-[#F8F8F8] rounded-t-[20px] lg:rounded-l-[20px] lg:rounded-r-none">
          {/* Purchase Price Section */}
          <div className="mb-6">
            <label className="block text-black text-base mb-2">
              Purchase Price
            </label>
            <div className="text-[22px] leading-[28px] font-semibold mb-2">
              {convertCurrency(purchasePrice)} {selectedCurrency}
            </div>
            <input
              type="range"
              min="300000"
              max="50000000"
              value={purchasePrice}
              onChange={(e) => handlePurchasePriceChange(Number(e.target.value))}
              className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer range-input"
              style={{
                background: `linear-gradient(to right, #113564 ${
                  (purchasePrice / 50000000) * 100
                }%, #DDDDDD ${(purchasePrice / 50000000) * 100}%)`,
              }}
            />
            <div className="flex justify-between text-base text-[#999999] mt-2">
              <span>AED 300,000</span>
              <span>AED 50,000,000</span>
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
                {item === "uae-nationals" && "UAE Nationals"}
                {item === "uae-residents" && "UAE Residents"}
                {item === "non-residents" && "Non-residents"}
              </button>
            ))}
          </div>

          {/* Down Payment Section */}
          <div className="mb-6">
            <label className="block text-black text-base mb-2">
              Down Payment
            </label>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[22px] leading-[28px] font-semibold mb-2">
                {convertCurrency(downPayment)} {selectedCurrency}
              </span>
              <span className="text-[22px] leading-[28px] font-semibold">
                {((downPayment / purchasePrice) * 100).toFixed(1)}%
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
                background: `linear-gradient(to right, #113564 ${
                  (downPayment / 50000000) * 100
                }%, #DDDDDD ${(downPayment / 50000000) * 100}%)`,
              }}
            />
            <div className="flex justify-between text-base text-[#999999] mt-2">
              <span>AED 100,000</span>
              <span>AED 50,000,000</span>
            </div>
          </div>

          {/* Loan Period Section */}
          <div>
            <label className="block text-black text-base mb-2">
              Loan Period (Years)
            </label>
            <div className="text-[22px] leading-[28px] font-semibold mb-2">
              {loanPeriod}
            </div>
            <input
              type="range"
              min="3"
              max="30"
              value={loanPeriod}
              onChange={(e) => setLoanPeriod(Number(e.target.value))}
              className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer range-input"
              style={{
                background: `linear-gradient(to right, #113564 ${
                  ((loanPeriod - 3) / 27) * 100
                }%, #DDDDDD ${((loanPeriod - 3) / 27) * 100}%)`,
              }}
            />
            <div className="flex justify-between text-base text-[#999999] mt-2">
              <span>3 Years</span>
              <span>30 Years</span>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="w-full lg:w-[30%] p-[30px] bg-[#0D183C] rounded-b-[20px] lg:rounded-r-[20px] lg:rounded-l-none text-white flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold mb-4">Principal and Interest</h2>
            <p className="text-[28px] font-semibold mb-6">
              {convertCurrency(Number(monthlyPayment))} {selectedCurrency}
            </p>
          </div>
          <div>
            <div className="text-base mb-2">
              <div className="flex justify-between mb-2">
                <span>Home Price</span>
                <span>
                  {selectedCurrency}{" "}
                  {convertCurrency(purchasePrice).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between mb-2">
                <span>Down Payment</span>
                <span>
                  {selectedCurrency}{" "}
                  {convertCurrency(downPayment).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between mb-2">
                <span>Interest</span>
                <span>{interestRate.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Loan Period</span>
                <span>{loanPeriod} years</span>
              </div>
            </div>
            <LeadForm
              btn_text="Get a mortgage quote"
              btn_class="w-full hover:bg-transparent text-white py-2 mt-4 rounded-md border border-primary bg-primary hover:border-white"
            />
            <button
              className="w-full bg-transparent text-white py-2 mt-4 rounded-md border border-white hover:bg-primary hover:border-primary"
              onClick={() => setIsModalOpen(true)}
            >
              View upfront costs
            </button>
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
              Estimated Upfront Costs
            </h2>
            <ul className="mb-4 text-[14px] sm:text-[15px] leading-5">
              <li className="flex justify-between mb-2">
                <span>Sale Price</span>
                <span>
                  {selectedCurrency}{" "}
                  {convertCurrency(Number(effectivePurchasePrice)).toLocaleString()}
                </span>
              </li>
              <li className="flex justify-between mb-2">
                <span>Real Estate Agency Fee</span>
                <span>
                  {selectedCurrency}{" "}
                  {convertCurrency(realEstateAgencyFee).toLocaleString()}
                </span>
              </li>
              <li className="flex justify-between mb-2">
                <span>DLD Fee</span>
                <span>
                  {selectedCurrency} {convertCurrency(dldFee).toLocaleString()}
                </span>
              </li>
              <li className="flex justify-between mb-2">
                <span>Registration Trustee Fees</span>
                <span>
                  {selectedCurrency}{" "}
                  {convertCurrency(
                    Number(registrationTrusteeFee),
                  ).toLocaleString()}
                </span>
              </li>
              <li className="flex justify-between font-bold border-t pt-2">
                <span>Total Upfront Costs</span>
                <span>
                  {selectedCurrency}{" "}
                  {convertCurrency(Number(totalUpfrontCosts))}
                </span>
              </li>
            </ul>

            <div className="bg-[#F6F9FF] p-3 rounded-md text-[12px] sm:text-[11px] leading-4">
              <p>
                Besides the upfront purchase price, the extra fees are given
                above.
              </p>
            </div>
            <p className="text-[11px] sm:text-[11px] leading-4 pt-4 text-center">
              APL Property makes no warranties or representations regarding the
              estimated costs; this data is provided for general information
              purposes only.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
