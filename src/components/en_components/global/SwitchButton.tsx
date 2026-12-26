import React, { useState, ReactNode } from "react";

interface Option {
  label: string;
  icon?: ReactNode;
}

interface SwitchButtonProps {
  options: Option[];
  activeValue?: string;
  onChange: (value: string) => void;
}

const SwitchButton: React.FC<SwitchButtonProps> = ({
  options,
  activeValue,
  onChange,
}) => {
  const [selected, setSelected] = useState<string>(
    activeValue || options[0].label,
  );

  const currentSelected = activeValue || selected;

  const handleClick = (option: Option) => {
    setSelected(option.label);
    onChange(option.label);
  };

  return (
    <div className="flex w-[130px] h-[36px] bg-white border border-[#DDDDDD] rounded-md p-[2px]">
      {options.map((option) => {
        const isActive =
          currentSelected.trim().toUpperCase() ===
          option.label.trim().toUpperCase();
        const activeClass = isActive ? "text-[#005c99]" : "text-[#0D183C]";
        return (
          <button
            key={option.label}
            className={`flex-1 flex items-center justify-center gap-1 text-[13px] leading-[16px] font-normal rounded-[4px] transition-all 
              ${
                isActive
                  ? "bg-[#E3F4F9] text-[#005c99]"
                  : "bg-white text-[#0D183C]"
              }`}
            onClick={() => handleClick(option)}
          >
            {/* ✅ Dynamically apply `className` to icons */}
            {option.icon && (
              <span className={activeClass}>
                {React.cloneElement(
                  option.icon as React.ReactElement<{ className: string }>,
                  {
                    className: activeClass,
                  },
                )}
              </span>
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
export default SwitchButton;
