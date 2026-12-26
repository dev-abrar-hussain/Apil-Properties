"use client";
import { useState } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { getPropertyTypes, IPropertyTypes } from "@/server/property-types";
import SearchFilter from "./search/SearchFilter";

export default function SearchTab() {
  const [activeTab, setActiveTab] = useState("sale");

  const {
    data: propertyTypes,
    isLoading: isLoadingPropertyTypes,
    error: errorPropertyTypes,
  } = useQuery({
    queryKey: ["property-types"],
    queryFn: getPropertyTypes,
  }) as { data: IPropertyTypes[]; isLoading: boolean; error: unknown };

  return (
    <div className="w-full px-4 ">
      <div
        className="max-w-5xl mx-auto rounded-b-lg"
        style={{
          boxShadow: "0px 5px 10px #00000029",
        }}
      >
        <div className="bg-secondary rounded-t-lg shadow-md p-4">
          {/* Tabs Navigation */}
          <div className="flex justify-between md:justify-start overflow-auto">
            {!isLoadingPropertyTypes &&
              !errorPropertyTypes &&
              propertyTypes?.map(({ id, name, slug }: IPropertyTypes) => (
                <button
                  key={id}
                  className={`w-auto px-4 py-2 mx-1 text-sm font-semibold rounded-full transition-all duration-300 capitalize ${
                    activeTab === slug
                      ? "bg-[#61B6F6] text-white"
                      : "text-white bg-transparent"
                  }`}
                  onClick={() => setActiveTab(slug)}
                >
                  {name}
                </button>
              ))}
          </div>

          {/* Tabs Content */}
          <div className="mt-4 space-y-2">
            {propertyTypes?.map(({ id, slug }) =>
              activeTab === slug ? (
                <SearchFilter
                  key={slug}
                  propertyTypeIdfromSlug={id}
                  homePageToPropertyTypeRedirectLink="/ar/properties"
                />
              ) : null
            )}
          </div>
        </div>

        {/* AI Info Bar */}
        <div className="p-3 bg-[#EAFFFA] flex flex-col md:flex-row items-center justify-between px-4 text-sm rounded-b-lg space-y-2 md:space-y-0 max-w-5xl mx-auto">
          <div className="flex items-center justify-center md:justify-start">
            <Image
              className="w-10 h-auto md:w-auto md:h-auto pl-4"
              src="/assets/images/AI.png"
              alt="أيقونة الذكاء الاصطناعي"
              width={40}
              height={40}
            />
            <div className="text-center md:text-left">
              هل تريد معرفة المزيد عن العقارات في الإمارات باستخدام الذكاء
              الاصطناعي؟
            </div>
          </div>
          <a
            href="https://apilproperties.com/apilgpt"
            className="flex items-center justify-center  md:ml-0 text-secondary font-semibold"
          >
            <p className="pl-1">جرّب ApilGPT</p>
            <svg
              className="rtl-directional-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="12"
              viewBox="0 0 16 12"
            >
              <path
                id="Arrow_right"
                data-name="Arrow right"
                d="M13.775,46.786,8.7,41.576a.757.757,0,0,0-1.088,0l-.461.473a.794.794,0,0,0-.224.558.81.81,0,0,0,.224.565l2.96,3.046H-1.241A.761.761,0,0,0-2,46.994v.669a.791.791,0,0,0,.759.811H10.146L7.153,51.536a.8.8,0,0,0,0,1.109l.461.472a.757.757,0,0,0,1.088,0l5.075-5.209a.811.811,0,0,0,0-1.121Z"
                transform="translate(2 -41.346)"
                fill="#113564"
              />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
