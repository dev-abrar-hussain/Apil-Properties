"use client";
import { useState } from "react";
// import Image from "next/image";
import ImageComponent from "@/en_components/ui/ImageComponent";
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
    <div className="w-full">
      <div className="relative z-[120] mx-auto max-w-5xl overflow-visible rounded-[22px] border border-[#E6E6E6] bg-white shadow-[0_16px_40px_rgba(17,53,100,0.12)]">
        <div className="rounded-t-[22px] bg-secondary px-4 py-4 md:px-5">
          {/* Tabs Navigation */}
          <div className="flex justify-between overflow-auto md:justify-start">
            {!isLoadingPropertyTypes &&
              !errorPropertyTypes &&
              propertyTypes?.map(({ id, name, slug }: IPropertyTypes) => (
                <button
                  key={id}
                  className={`mx-1 w-auto whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 capitalize ${
                    activeTab === slug
                      ? "bg-[#61B6F6] text-white"
                      : "bg-transparent text-white"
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
                  homePageToPropertyTypeRedirectLink="/properties"
                />
              ) : null,
            )}
          </div>
        </div>

        {/* AI Info Bar */}
        <div className="rounded-b-[22px] flex flex-col items-center justify-center gap-2 bg-[#EAFFFA] px-4 py-3 text-sm md:flex-row md:justify-between">
          <div className="flex items-center justify-center md:justify-start">
            <ImageComponent
              className="w-10 h-auto md:w-auto md:h-auto pr-2"
              src="asset/image/AI_1764925775.webp"
              alt="AI Icon"
              width={40}
              height={40}
            />
            <div className="text-center md:text-left">
              Want to find out more about UAE real estate using AI?
            </div>
          </div>
          <a href="https://apilproperties.com/apilgpt" className="flex items-center justify-center text-secondary font-semibold md:ml-auto">
            <p className="pl-1">Try ApilGPT</p>
            <svg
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
