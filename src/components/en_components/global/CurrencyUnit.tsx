"use client";
// import React, {useRef} from "react";
import SwitchButton from "./SwitchButton";
// import { AlertBellIcon, DropdownIcon } from "./icons";
// import MapSwitch from "@/components/buy/MapSwitcher";
import { useCurrency } from "@/context/CurrencyContext";

interface Props {
  setCurrency?: (options: string) => void;
  setUnit?: (options: string) => void;
}

const CurrencyUnitSwitcher: React.FC<Props> = ({ setCurrency, setUnit }) => {
  // Use global context for currency and unit
  const {
    currency,
    unit,
    setCurrency: setGlobalCurrency,
    setUnit: setGlobalUnit,
  } = useCurrency();

  return (
    <div className="py-6 flex flex-wrap justify-center md:justify-between items-center gap-3 md:gap-0">
      <div className="flex flex-wrap gap-3">
        {/* Currency Switch */}
        <SwitchButton
          options={[{ label: "AED" }, { label: "USD" }]}
          activeValue={currency}
          onChange={(value) => {
            if (setCurrency) setCurrency(value);
            setGlobalCurrency(value);
          }}
        />

        {/* Area Unit Switch */}
        <SwitchButton
          options={[{ label: "SQ FT" }, { label: "SQ M" }]}
          activeValue={unit}
          onChange={(value) => {
            if (setUnit) setUnit(value);
            setGlobalUnit(value);
          }}
        />
      </div>
      <div className="flex flex-wrap justify-center gap-3"></div>
    </div>
  );
};

export default CurrencyUnitSwitcher;
