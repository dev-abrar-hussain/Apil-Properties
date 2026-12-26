"use client";
import React, { useState, useEffect, useRef } from "react";
// import axios from "@/axios/axiosInstance.js";
import { FetchAr } from "@/utils/fetchAr";

import type { IPropertyTypes } from "@/server/property-types";
import type { IPropertyPurpose } from "@/utils/propertyPurpose";
import { useRouter } from "next/navigation";
import { buildPropertyPriceRange } from "@/utils/apilPropertySearch";
import BedroomPurposeTabs, {
  usePurposeBedrooms,
} from "@/components/apil-ui/shared/BedroomPurposeTabs";

interface DropdownOption {
  id: number;
  name: string;
  slug?: string;
  property_purpose?: IPropertyPurpose | null;
}

interface FormValues {
  search: string;
  propertyType: number;
  propertyCategory: number;
  bedroomType: {
    bedroom: number;
  };
  area: {
    min: string;
    max: string;
  };
  price: {
    min: string;
    max: string;
  };
  status: string;
}

interface Props {
  searchParams?: { [key: string]: string | string[] | undefined };
  community_id?: number;
  category_id?: number;
  bedroom_id?: number;
  propertyTypeIdfromSlug?: number;
  homePageToPropertyTypeRedirectLink?: string;
}

function getSearchParamValue(
  params: Props["searchParams"] | undefined,
  key: string,
) {
  const value = params?.[key];

  if (Array.isArray(value)) return value[0] || "";

  return value || "";
}

function getMergedSearchHref(basePath: string, params: URLSearchParams) {
  const [pathname, query = ""] = basePath.split("?");
  const mergedParams = new URLSearchParams(query);

  params.forEach((value, key) => {
    mergedParams.set(key, value);
  });

  const mergedQuery = mergedParams.toString();

  return mergedQuery ? `${pathname}?${mergedQuery}` : pathname;
}

const SearchFilter: React.FC<Props> = ({
  searchParams,
  community_id,
  category_id,
  bedroom_id,
  propertyTypeIdfromSlug,
  homePageToPropertyTypeRedirectLink,
}) => {
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [categories, setCategories] = useState<DropdownOption[]>([]);
  const [propertyTypes, setPropertyTypes] = useState<IPropertyTypes[]>([]);
  const {
    activePurposeId,
    setActivePurposeId,
    bedroomOptions: bedrooms,
    bedroomsLoading,
  } = usePurposeBedrooms("ar");
  const [statuses, setStatuses] = useState<DropdownOption[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [buttonText, setButtonText] = useState("عرض المزيد من الفلاتر");

  const toggleVisibility = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsVisible(!isVisible);
    setButtonText(isVisible ? "عرض المزيد من الفلاتر" : "عرض أقل");
  };
  const [formValues, setFormValues] = useState<FormValues>({
    search: "",
    propertyType: 0,
    propertyCategory: 0,
    bedroomType: {
      bedroom: 0,
    },
    area: {
      min: "",
      max: "",
    },
    price: {
      min: "",
      max: "",
    },
    status: "",
  });

  const router = useRouter();

  const searchQueryValue = searchParams ?? {};

  const preservedLocationFilters = [
    [
      "filter[country_slug]",
      getSearchParamValue(searchParams, "filter[country_slug]"),
    ],
    [
      "filter[country_id]",
      getSearchParamValue(searchParams, "filter[country_id]"),
    ],
    [
      "filter[city_slug]",
      getSearchParamValue(searchParams, "filter[city_slug]"),
    ],
    ["filter[city_id]", getSearchParamValue(searchParams, "filter[city_id]")],
    [
      "filter[community_area_slug]",
      getSearchParamValue(searchParams, "filter[community_area_slug]"),
    ],
    [
      "filter[community_area_id]",
      getSearchParamValue(searchParams, "filter[community_area_id]"),
    ],
  ] as const;

  const statusId = Array.isArray(searchQueryValue["filter[status_id]"])
    ? searchQueryValue["filter[status_id]"][0]
    : searchQueryValue["filter[status_id]"] || "";

  const bedroomId = Array.isArray(searchQueryValue["filter[bedroom_id]"])
    ? searchQueryValue["filter[bedroom_id]"][0]
    : searchQueryValue["filter[bedroom_id]"] || "";

  const propertyCategoryId = Array.isArray(
    searchQueryValue["filter[category_id]"],
  )
    ? searchQueryValue["filter[category_id]"][0]
    : searchQueryValue["filter[category_id]"] || "";

  const searchString = Array.isArray(searchParams?.["filter[combined_search]"])
    ? searchParams?.["filter[combined_search]"][0]
    : searchParams?.["filter[combined_search]"] || "";

  const price = Array.isArray(searchParams?.["filter[price]"])
    ? searchParams?.["filter[price]"][0]
    : searchParams?.["filter[price]"] || "";

  const size = Array.isArray(searchParams?.["filter[size_sq_ft]"])
    ? searchParams?.["filter[size_sq_ft]"][0]
    : searchParams?.["filter[size_sq_ft]"] || "";

  const rawPropertyType = Array.isArray(
    searchQueryValue["filter[property_type_ids]"] ||
      searchQueryValue["filter[property_type_id]"],
  )
    ? searchQueryValue["filter[property_type_ids]"]?.[0] ||
      searchQueryValue["filter[property_type_id]"]?.[0] ||
      ""
    : searchQueryValue["filter[property_type_ids]"] ||
      searchQueryValue["filter[property_type_id]"] ||
      "";

  const propertyTypeId = rawPropertyType.includes("2") ? "2" : rawPropertyType;

  const propertystatusId = Array.isArray(searchQueryValue["filter[status_id]"])
    ? searchQueryValue["filter[status_id]"][0]
    : searchQueryValue["filter[status_id]"] || "";

  function splitData(inputString: string) {
    return inputString ? inputString.split("-") : ["", ""];
  }

  useEffect(() => {
    // Initialize form values
    setFormValues({
      search: searchString,
      propertyType:
        propertyTypeIdfromSlug || (propertyTypeId ? Number(propertyTypeId) : 0),
      propertyCategory:
        category_id || propertyCategoryId
          ? Number(category_id || propertyCategoryId)
          : 0,
      bedroomType: {
        bedroom: Number(bedroom_id || bedroomId),
      },
      area: {
        min: splitData(size)[0],
        max: splitData(size)[1],
      },
      price: {
        min: splitData(price)[0],
        max: splitData(price)[1],
      },
      status: statusId || propertystatusId || "",
    });
  }, [
    searchString,
    propertyTypeId,
    propertystatusId,
    propertyCategoryId,
    bedroomId,
    size,
    price,
    statusId,
    bedroom_id,
    category_id,
    propertyTypeIdfromSlug,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (formValues.search)
      params.append("filter[combined_search]", formValues.search);
    if (formValues.propertyType) {
      const pType = Number(formValues.propertyType);
      if (pType === 2) {
        params.append("filter[property_type_ids]", "2,5");
      } else {
        params.append("filter[property_type_ids]", pType.toString());
      }
    }
    if (formValues.status)
      params.append("filter[status_id]", formValues.status);
    if (formValues.propertyCategory)
      params.append(
        "filter[category_id]",
        formValues.propertyCategory.toString(),
      );
    if (formValues.bedroomType.bedroom)
      params.append(
        "filter[bedroom_id]",
        formValues.bedroomType.bedroom.toString(),
      );

    if (formValues.area.min && formValues.area.max) {
      params.append(
        "filter[size_sq_ft]",
        `${formValues.area.min}-${formValues.area.max}`,
      );
    }

    const priceRange = buildPropertyPriceRange(
      formValues.price.min,
      formValues.price.max,
    );
    if (priceRange) params.append("filter[price]", priceRange);

    if (community_id) params.set("community_id", community_id.toString());

    preservedLocationFilters.forEach(([key, value]) => {
      if (value && !params.has(key)) {
        params.set(key, value);
      }
    });

    const rawTarget = homePageToPropertyTypeRedirectLink || "/ar/properties";
    const targetLink =
      rawTarget.startsWith("/ar/") || rawTarget === "/ar"
        ? rawTarget
        : `/ar${rawTarget.startsWith("/") ? "" : "/"}${rawTarget}`;

    router.push(getMergedSearchHref(targetLink, params));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleNestedInputChange = (
    parentField: keyof FormValues,
    field: string,
    value: string,
  ) => {
    setFormValues((prev) => ({
      ...prev,
      [parentField]: {
        ...((prev[parentField] as object) || {}),
        [field]: value,
      },
    }));
  };

  const fetchData = async () => {
    try {
      const [categoriesRes, propertyTypesRes, statusesRes] = await Promise.all([
        FetchAr<{ data: DropdownOption[] }>("categories?"),
        FetchAr<IPropertyTypes[]>("property-types?"),
        FetchAr<{ data: DropdownOption[] }>("status?"),
      ]);

      setCategories(categoriesRes.data || []);
      setPropertyTypes(propertyTypesRes || []);
      setStatuses(statusesRes.data || []);
    } catch (error) {
      console.error("Error fetching filter data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      let isOutside = true;

      Object.values(dropdownRefs.current).forEach((ref) => {
        if (ref && ref.contains(event.target as Node)) {
          isOutside = false;
        }
      });

      if (isOutside) {
        setOpenDropdown(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative z-[900] bg-secondary  rounded-[10px] w-full max-w-[1020px] h-full mx-auto p-4">
      <form className="w-full max-w-[1020px]" onSubmit={handleSubmit}>
        {/* First Row - No Gaps, Full Alignment */}
        <div className="grid grid-cols-1 gap-2 md:grid-cols-12 md:gap-0 w-full">
          {/* Search Input */}
          <div className="relative md:col-span-7 flex bg-white rounded-l-md rounded-r-md md:rounded-l-none overflow-hidden h-[44px] border-l border-gray-300">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              {/* <SearchIcon /> */}
            </span>
            <input
              type="text"
              name="search"
              value={formValues.search}
              onChange={handleInputChange}
              placeholder="ابحث عن المدينة، المجتمع، المبنى"
              className="w-full pr-4 md:pr-10 pl-3 outline-none text-text h-full text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-0 sm:grid-cols-3 md:col-span-5">
            {/* Rent Type Dropdown */}
            <div
              className="relative h-full"
              ref={(el) => {
                dropdownRefs.current["propertyType"] = el;
              }}
            >
              <button
                type="button"
                name="propertyType"
                className=" h-[44px] flex items-center justify-between px-2 md:px-4 w-full bg-white text-text text-sm outline-none border-l border-gray-300 rounded-md md:rounded-none appearance-none"
                onClick={() =>
                  setOpenDropdown((prev) =>
                    prev === "propertyType" ? null : "propertyType",
                  )
                }
              >
                <span className="flex w-full items-center justify-between gap-x-1">
                  {formValues.propertyType
                    ? propertyTypes.find(
                        (t) => t.id === Number(formValues.propertyType),
                      )?.name || "شراء"
                    : "شراء"}
                  {/* <DropdownIcon /> */}
                </span>
              </button>

              {openDropdown === "propertyType" && (
                <div className="absolute left-0 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-[330px] overflow-y-auto z-50">
                  {propertyTypes.map((option) => (
                    <div
                      key={option.id}
                      className="px-4 py-2 text-sm font-normal text-black hover:bg-gray-100 cursor-pointer"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        setFormValues((prev) => ({
                          ...prev,
                          propertyType: option.id,
                        }));
                        setOpenDropdown(null);
                      }}
                    >
                      {option.name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* status Type Dropdown */}
            <div
              className="relative h-full"
              ref={(el) => {
                dropdownRefs.current["status"] = el;
              }}
            >
              <button
                type="button"
                name="propertyType"
                className=" h-[44px] flex items-center justify-between px-2 md:px-4 w-full bg-white text-text text-sm outline-none border-l border-gray-300 rounded-md md:rounded-none appearance-none"
                onClick={() =>
                  setOpenDropdown((prev) =>
                    prev === "status" ? null : "status",
                  )
                }
              >
                <span className="flex w-full items-center justify-between gap-x-2">
                  {formValues.status
                    ? statuses.find(
                        (item) => item.id === Number(formValues.status),
                      )?.name || "الحالة"
                    : "الحالة"}
                  {/* <DropdownIcon /> */}
                </span>
              </button>

              {openDropdown === "status" && (
                <div className="absolute left-0 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-[330px] overflow-y-auto z-50">
                  {statuses.map((option) => (
                    <div
                      key={option.id}
                      className="px-4 py-2 text-sm font-normal text-black hover:bg-gray-100 cursor-pointer"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        setFormValues((prev) => ({
                          ...prev,
                          status: option.id.toString(),
                        }));
                        setOpenDropdown(null);
                      }}
                    >
                      {option.name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="bg-primary text-white text-sm px-6 h-[44px] rounded-md md:rounded-l-md md:rounded-r-none col-span-2 sm:col-span-1"
            >
              بحث
            </button>
          </div>
        </div>

        {/* Second Row */}
        <div
          className={`w-full grid grid-cols-1 md:grid-cols-4 gap-2 justify-between mt-2 transition-all duration-300 ease-in-out ${
            isVisible ? "block" : "hidden sm:grid"
          }`}
        >
          <div
            className="relative h-full "
            ref={(el) => {
              dropdownRefs.current["propertyCategory"] = el;
            }}
          >
            <button
              name="propertyCategory"
              type="button"
              className="flex items-center w-full h-[44px] justify-between px-4  bg-white text-text text-sm outline-none  border-l border-gray-300 rounded-md appearance-none"
              onClick={() =>
                setOpenDropdown((prev) =>
                  prev === "propertyCategory" ? null : "propertyCategory",
                )
              }
            >
              <span className="flex w-full items-center justify-between gap-x-2">
                {formValues.propertyCategory
                  ? categories.find(
                      (item) => item.id === Number(formValues.propertyCategory),
                    )?.name
                  : "الفئات"}
                {/* <DropdownIcon /> */}
              </span>
            </button>

            {openDropdown === "propertyCategory" && (
              <div className="absolute left-0 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-[330px] overflow-y-auto z-50">
                {categories.map((option) => (
                  <div
                    key={option.id}
                    className="px-4 py-2 text-sm font-normal text-black hover:bg-gray-100 cursor-pointer"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      setFormValues((prev) => ({
                        ...prev,
                        propertyCategory: option.id,
                      }));
                      setOpenDropdown(null);
                    }}
                  >
                    {option.name}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div
            className="relative h-full"
            ref={(el) => {
              dropdownRefs.current["bedroomType"] = el;
            }}
          >
            {/* Button as Select */}
            <button
              name="bedroomType"
              type="button"
              className="flex items-center w-full h-[44px] justify-between px-4  bg-white text-text text-sm outline-none  border-l border-gray-300 rounded-md"
              onClick={() =>
                setOpenDropdown((prev) =>
                  prev === "bedroomType" ? null : "bedroomType",
                )
              }
            >
              <span className="flex w-full items-center justify-between gap-x-2">
                {formValues.bedroomType.bedroom
                  ? bedrooms.find(
                      (item) =>
                        item.id === Number(formValues.bedroomType.bedroom),
                    )?.name
                  : "نوع غرفة النوم"}
                {/* <DropdownIcon /> */}
              </span>
            </button>

            {/* Dropdown Menu */}
            {openDropdown === "bedroomType" && (
              <div className="absolute left-0 z-[1000] mt-2 w-full min-w-0 rounded-lg border border-gray-300 bg-white p-4 shadow-lg md:min-w-[470px]">
                {/* Bedrooms Section */}
                <div>
                  <BedroomPurposeTabs
                    locale="ar"
                    value={activePurposeId}
                    onChange={(purposeId) => {
                      setActivePurposeId(purposeId);
                      setFormValues((prev) => ({
                        ...prev,
                        bedroomType: {
                          ...prev.bedroomType,
                          bedroom: 0,
                        },
                      }));
                    }}
                  />
                  <h3 className="text-[18px] font-semibold text-text mb-2">
                    غرف النوم
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={`h-[36px] w-auto rounded-lg border px-4 text-sm ${
                        formValues.bedroomType.bedroom === 0
                          ? "border-[#61B6F6] text-[#61B6F6]"
                          : "border-gray-300 bg-gray-100 text-text"
                      }`}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        setFormValues((prev) => ({
                          ...prev,
                          bedroomType: {
                            ...prev.bedroomType,
                            bedroom: 0,
                          },
                        }));
                        setOpenDropdown(null);
                      }}
                    >
                      أي عدد من غرف النوم
                    </button>
                    {bedroomsLoading ? (
                      <span className="px-2 py-2 text-sm text-gray-500">
                        جار تحميل غرف النوم...
                      </span>
                    ) : (
                      bedrooms.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          className={`h-[36px] w-auto rounded-lg border bg-[#F7F7F7] px-4 text-sm ${
                            formValues.bedroomType.bedroom === item.id
                              ? "border-[#61B6F6] text-[#61B6F6]"
                              : "border-gray-300 bg-gray-100 text-text"
                          }`}
                          onMouseDown={(event) => {
                            event.preventDefault();
                            setFormValues((prev) => ({
                              ...prev,
                              bedroomType: {
                                ...prev.bedroomType,
                                bedroom:
                                  prev.bedroomType.bedroom === item.id
                                    ? 0
                                    : item.id,
                              },
                            }));
                            setOpenDropdown(null);
                          }}
                        >
                          {item.name}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div
            className="relative h-full"
            ref={(el) => {
              dropdownRefs.current["area"] = el;
            }}
          >
            {/* Button as Select */}
            <button
              name="area"
              type="button"
              className="flex items-center justify-between  w-full px-4  bg-white text-text text-sm  outline-none h-[44px] border-l border-gray-300 rounded-md"
              onClick={() =>
                setOpenDropdown((prev) => (prev === "area" ? null : "area"))
              }
            >
              <span className="flex w-full items-center justify-between gap-x-2">
                {formValues.area.min || formValues.area.max ? (
                  <>
                    المساحة {formValues.area.min} - {formValues.area.max} (قدم
                    مربع)
                  </>
                ) : (
                  <>المساحة (قدم مربع)</>
                )}
                {/* <DropdownIcon /> */}
              </span>
            </button>
            {openDropdown === "area" && (
              <div className="absolute left-0 mt-2 min-w-[360px] bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-50">
                <h3 className="text-[18px] font-semibold text-text mb-2">
                  المساحة (قدم مربع)
                </h3>

                <div className="flex gap-4">
                  <input
                    type="number"
                    placeholder="أدنى مساحة"
                    value={formValues.area.min}
                    onChange={(e) =>
                      handleNestedInputChange("area", "min", e.target.value)
                    }
                    className="w-full h-[44px] px-4 border border-gray-300 rounded-lg text-text text-sm outline-none bg-white appearance-none"
                  />
                  <input
                    type="number"
                    value={formValues.area.max}
                    onChange={(e) =>
                      handleNestedInputChange("area", "max", e.target.value)
                    }
                    placeholder="أقصى مساحة"
                    className="w-full h-[44px] px-4 border border-gray-300 rounded-lg text-text text-sm outline-none bg-white appearance-none"
                  />
                </div>
              </div>
            )}
          </div>
          <div
            className="relative h-full"
            ref={(el) => {
              dropdownRefs.current["price"] = el;
            }}
          >
            {/* Button as Select */}
            <button
              name="price"
              type="button"
              className="flex items-center justify-between w-full px-4  bg-white text-text text-sm outline-none h-[44px] border-l border-gray-300 rounded-md"
              onClick={() =>
                setOpenDropdown((prev) => (prev === "price" ? null : "price"))
              }
            >
              <span className="flex w-full items-center justify-between gap-x-2">
                {formValues.price.min || formValues.price.max ? (
                  <>
                    السعر {formValues.price.min} - {formValues.price.max}
                  </>
                ) : (
                  <>السعر</>
                )}
                {/* <DropdownIcon /> */}
              </span>
            </button>

            {/* Dropdown Menu */}
            {openDropdown === "price" && (
              <div className="absolute left-0 mt-2 min-w-[360px] bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-50">
                <h3 className="text-[18px] font-semibold text-text mb-2">
                  السعر
                </h3>

                <div className="flex gap-4">
                  <input
                    type="number"
                    value={formValues.price.min}
                    onChange={(e) =>
                      handleNestedInputChange("price", "min", e.target.value)
                    }
                    placeholder="أدنى سعر"
                    className="w-full h-[44px] px-4 border border-gray-300 rounded-lg text-text text-sm outline-none bg-white appearance-none"
                  />
                  <input
                    type="number"
                    value={formValues.price.max}
                    onChange={(e) =>
                      handleNestedInputChange("price", "max", e.target.value)
                    }
                    placeholder="أقصى سعر"
                    className="w-full h-[44px] px-4 border border-gray-300 rounded-lg text-text text-sm outline-none bg-white appearance-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </form>
      <button
        onClick={toggleVisibility}
        className="sm:hidden text-white text-sm !text-center mt-2"
      >
        {buttonText}
      </button>
    </div>
  );
};

export default SearchFilter;
