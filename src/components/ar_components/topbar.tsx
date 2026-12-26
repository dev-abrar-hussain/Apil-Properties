"use client";

import type { IContactUs } from "@/types/contactUs";
// LanguageSwitcher
import CurrencyUnitSwitcher from "./global/CurrencyUnit";

import { formatArabicPhone } from "@/utils/arabicFormat";

export default function topbar({ contactUs }: { contactUs: IContactUs }) {

  return (
    <div className="custom-container px-4 hidden md:block">
      {" "}
      {/**sticky top-0 z-[1000] bg-white**/}
      {/* Top Bar (Hidden on Mobile) */}
      <div className="h-10  md:flex justify-end items-center">
        {/* Contact Numbers */}
        <div className="flex items-center gap-x-8">
          <div className="hidden md:flex gap-x-4 text-text text-sm font-medium">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 32 32"
            >
              <path
                id="Call"
                d="M27.312,4.684A16,16,0,1,0,32,16,16,16,0,0,0,27.312,4.684Zm-3.081,17.6,0,0v-.005l-.811.805a4.267,4.267,0,0,1-4.027,1.152A14.177,14.177,0,0,1,15.274,22.4a19.023,19.023,0,0,1-3.248-2.619A19.169,19.169,0,0,1,9.6,16.834a14.932,14.932,0,0,1-1.824-3.691A4.267,4.267,0,0,1,8.842,8.786l.949-.949a.677.677,0,0,1,.958,0l3,3a.677.677,0,0,1,0,.958l-1.76,1.76a1.435,1.435,0,0,0-.149,1.867,20.584,20.584,0,0,0,2.107,2.459,20.457,20.457,0,0,0,2.5,2.459,1.445,1.445,0,0,0,1.845-.16l1.7-1.728a.677.677,0,0,1,.958,0l3,3.008A.677.677,0,0,1,24.231,22.287Z"
                transform="translate(0 0)"
                fill="#30d576"
              />
            </svg>
            <span>
              <a
                href={`https://wa.me/${contactUs?.whatsapp_number}`}
                target="_blank"
              >
                <span dir="ltr">{formatArabicPhone(contactUs?.whatsapp_number)}</span>
              </a>
            </span>
            <span>|</span>
            <span>
              <a href={`tel:${contactUs?.phone_number}`}>
                <span dir="ltr">{formatArabicPhone(contactUs?.phone_number)}</span>
              </a>
            </span>
          </div>
          {/* <CurrencySwitcher /> */}
          {/* Language Dropdown */}
          {/* <LanguageSwitcher /> */}
          {/* <CurrencyUnitSwitcher /> */}
          <CurrencyUnitSwitcher />
        </div>
      </div>
      {/* Main Navigation */}
    </div>
  );
}
