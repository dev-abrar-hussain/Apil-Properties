"use client";
import { useCurrency } from "@/context/CurrencyContext";

export default function Price({ price }: { price: number }) {
  const { currency, exchangeRates } = useCurrency();

  // Price conversion based on selected currency
  const convertedPrice = price * (exchangeRates[currency] || 1);

  return (
    <h2 className="text-black text-2xl sm:text-5xl font-black">
      {convertedPrice
        ? `${currency} ${Number(convertedPrice).toLocaleString()}`
        : "Ask for price"}
    </h2>
  );
}
