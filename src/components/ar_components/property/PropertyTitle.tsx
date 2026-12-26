"use client";
import { useState } from "react";
import { useCurrency } from "@/context/CurrencyContext"; 
import { formatArabicPrice } from "@/utils/arabicFormat";

// Define an interface for the property data
interface PropertyData {
  id: string | number | null;
  name: string | null;
  address: string | null;
  price: number | null;
  status: string | null;
  downPayment: number | null;
}

interface PropertyTitleProps {
  propertyData: PropertyData;
}

export default function PropertyTitle({ propertyData }: PropertyTitleProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch the current currency and exchangeRates from the global context
  const { currency, exchangeRates } = useCurrency();

  // Upfront cost calculator
    let upfrontPrice = 0;

if (propertyData?.status === "Offplan") {
  const price = Number(propertyData?.price || 0);
  const downPaymentPercent = Number(propertyData?.downPayment || 0);
  upfrontPrice = (price * downPaymentPercent) / 100;
} else {
  upfrontPrice = Number(propertyData?.price || 0);
}

  // Calculate the real estate agency fee
  const realEstateAgencyFee =
    propertyData?.status === "Offplan" ? 0 : (upfrontPrice * 2.1) / 100;

  // DLD fee (Dubai Land Department)
  const dldFee = (propertyData?.price || 0 * 4) / 100;

  // Registration Trustee Fee based on price threshold
  const registrationTrusteeFee = upfrontPrice >= 500000 ? 4200 : 2100;

  // Total upfront costs
  const totalUpfrontCosts =
    upfrontPrice +
    Number(realEstateAgencyFee) +
    Number(dldFee) +
    registrationTrusteeFee;

  return (
    <>
  {/* الأزرار والمبدل */}
  <div className="flex flex-wrap justify-between py-3 items-end">
    <button
      className="flex justify-center items-center shadow-md text-[11px] md:text-[13px] leading-3 bg-primary text-white backdrop-blur-md isolation-auto before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary hover:text-gray-50 before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-2 overflow-hidden rounded-lg group"
      onClick={() => setIsModalOpen(true)}
    >
      التكاليف المبدئية
    </button>
    <div className="flex gap-3 sm:gap-[10px] mt-[-25px]"></div>
  </div>

  {/* قسم المودال */}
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
          التكاليف المبدئية المقدرة
        </h2>
        <ul className="mb-4 text-[14px] sm:text-[15px] leading-5">
          <li className="flex justify-between mb-2">
            <span>سعر البيع</span>
            <span>
              {formatArabicPrice(
                upfrontPrice,
                currency,
                exchangeRates[currency] || 1,
              )}
            </span>
          </li>
          <li className="flex justify-between mb-2">
            <span>رسوم وكالة العقارات</span>
            <span>
              {formatArabicPrice(
                realEstateAgencyFee,
                currency,
                exchangeRates[currency] || 1,
              )}
            </span>
          </li>
          <li className="flex justify-between mb-2">
            <span>رسوم دائرة الأراضي والأملاك</span>
            <span>
              {formatArabicPrice(
                dldFee,
                currency,
                exchangeRates[currency] || 1,
              )}
            </span>
          </li>
          <li className="flex justify-between mb-2">
            <span>رسوم التسجيل والموثق</span>
            <span>
              {formatArabicPrice(
                registrationTrusteeFee,
                currency,
                exchangeRates[currency] || 1,
              )}
            </span>
          </li>
          <li className="flex justify-between font-bold border-t pt-2">
            <span>إجمالي التكاليف المبدئية</span>
            <span>
              {formatArabicPrice(
                totalUpfrontCosts,
                currency,
                exchangeRates[currency] || 1,
              )}
            </span>
          </li>
        </ul>

        <div className="bg-[#F6F9FF] p-3 rounded-md text-[12px] sm:text-[11px] leading-4">
          <p>
            بالإضافة إلى سعر الشراء المبدئي، يتم تقديم الرسوم الإضافية
            المذكورة أعلاه.
          </p>
        </div>
        <p className="text-[11px] sm:text-[11px] leading-4 pt-4 text-center">
          لا تقدم APL Property أي ضمانات أو تمثيلات بشأن التكاليف المقدرة؛
          هذه البيانات مقدمة لأغراض المعلومات العامة فقط.
        </p>
      </div>
    </div>
  )}
</>

  );
}
