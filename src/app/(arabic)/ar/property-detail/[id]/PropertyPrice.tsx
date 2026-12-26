"use client";

import { useCurrency } from "@/context/CurrencyContext";
import { formatArabicPrice } from "@/utils/arabicFormat";

export default function Price({ price }: { price: number }) {
  const { currency, exchangeRates } = useCurrency();

  return (
    <h2 className="text-black text-2xl sm:text-5xl font-black">
      {formatArabicPrice(price, currency, exchangeRates[currency] || 1)}
    </h2>
  );
}
