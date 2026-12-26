"use client";
import React from "react";
import { formatArabicPrice } from "@/utils/arabicFormat";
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

  const rate = exchangeRates[currency] ?? (currency === "USD" ? 0.27 : 1);
  const displayPrice = formatArabicPrice(
    price,
    currency,
    rate,
  );

  return (
    <p className="text-secondary text-[26px] font-bold">
      {displayPrice}
    </p>
  );
};

export default PropertyCardPrice;
