"use client";
import React from "react";
import { useCurrency } from "@/context/CurrencyContext";

interface PropertyCardPriceProps {
  price?: string | number | null;
  currency?: string;
  exchangeRates?: { [key: string]: number };
}

const PropertyCardPrice: React.FC<PropertyCardPriceProps> = ({
  price,
  currency: propCurrency,
  exchangeRates: propExchangeRates,
}) => {
  const currencyContext = useCurrency();
  const currency = propCurrency || currencyContext?.currency || "AED";
  const exchangeRates =
    propExchangeRates || currencyContext?.exchangeRates || { AED: 1, USD: 0.27 };

  // Round to two decimal places
  const roundToTwoDecimals = (value: number): number => {
    return Math.round(value * 100) / 100;
  };

  const rate = exchangeRates[currency] ?? (currency === "USD" ? 0.27 : 1);
  const displayPrice = price
    ? `${currency} ${roundToTwoDecimals(Number(price) * rate).toLocaleString()}`
    : "Ask for Price";

  return (
    <p className="text-secondary text-[26px] font-bold">
      {displayPrice}
    </p>
  );
};

export default PropertyCardPrice;
