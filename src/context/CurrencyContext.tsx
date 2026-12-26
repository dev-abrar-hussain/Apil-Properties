"use client";
import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";

interface CurrencyContextType {
  currency: string;
  setCurrency: React.Dispatch<React.SetStateAction<string>>;
  unit: string;
  setUnit: React.Dispatch<React.SetStateAction<string>>;
  exchangeRates: { [key: string]: number };
  fetchExchangeRates: () => Promise<void>;
}

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export const CurrencyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState("AED");
  const [unit, setUnit] = useState("SQ FT");
  const [exchangeRates, setExchangeRates] = useState<{ [key: string]: number }>({ AED: 1, USD: 0.27 });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCurrency = localStorage.getItem("selectedCurrency");
      if (savedCurrency) setCurrency(savedCurrency);
      const savedUnit = localStorage.getItem("selectedUnit");
      if (savedUnit) setUnit(savedUnit);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedCurrency", currency);
    }
  }, [currency]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedUnit", unit);
    }
  }, [unit]);

  const fetchExchangeRates = async () => {
    try {
      // Check for cached data first
      const cachedRates = localStorage.getItem("exchangeRates");
      if (cachedRates) {
        setExchangeRates(JSON.parse(cachedRates));
        return;
      }

      // Fetch exchange rates from API
      const response = await fetch(
        "https://v6.exchangerate-api.com/v6/4e0f31625f3a09586166d289/latest/AED"
      );
      if (!response.ok) {
        throw new Error("Error fetching exchange rates");
      }
      const data = await response.json();

      const newRates = {
        AED: data.conversion_rates.AED || 1,
        USD: 1,
        ...data.conversion_rates,
      };

      // Store the fetched rates in localStorage for future use
      localStorage.setItem("exchangeRates", JSON.stringify(newRates));
      setExchangeRates(newRates);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchExchangeRates();
  }, []);

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        unit,
        setUnit,
        exchangeRates,
        fetchExchangeRates,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

// Custom hook to use currency context
export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
};
