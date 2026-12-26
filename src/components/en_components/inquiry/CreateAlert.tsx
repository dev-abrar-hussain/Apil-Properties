"use client";
import React, { useState, useEffect } from "react";
import { Fetch } from "@/utils/fetch";
import { toast } from "react-toastify";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { getCountryCodes } from "@/server/country-code";
import { createPortal } from "react-dom";
import { fetchCountryScopedCommunities } from "@/utils/countryScopedFilterOptions";

interface AlertFormData {
  type: string;
  community_area_id: number;
  frequency: string;
  name: string;
  email: string;
  country_code: string;
  phone_no: string;
  has_whatsapp: boolean;
}
interface CommunityData {
  name: string;
  id: number;
}

interface CreateAlertPopupProps {
  buttonClassName?: string;
  communityName?: string | null;
  communityId?: number | null;
  countrySlug?: string;
}

const normalizeCommunityName = (value?: string | null) =>
  value?.trim().toLowerCase().replace(/\s+/g, " ") || "";

const CreateAlertPopup = ({
  buttonClassName = "",
  communityName,
  communityId,
  countrySlug,
}: CreateAlertPopupProps) => {
  const [communities, setCommunities] = useState<CommunityData[]>([]);
  const [isPopupVisible, setPopupVisible] = useState(false);
  const [formData, setFormData] = useState<AlertFormData>({
    type: "drop_price",
    community_area_id: 0,
    frequency: "daily",
    name: "",
    email: "",
    country_code: "+97",
    phone_no: "",
    has_whatsapp: true,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);


  const {
    data: countryCodes,
    isLoading: isLoadingCountryCodes,
    error: errorCountryCodes,
  } = useQuery({
    queryKey: ["CountryCodes"],
    queryFn: getCountryCodes,
  });


  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const response = await fetchCountryScopedCommunities({
          apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "",
          countrySlug,
          includePriceRange: true,
        });
        const options = response.reduce<CommunityData[]>((items, community) => {
          const name =
            typeof community.name === "string" ? community.name.trim() : "";

          if (!community.id || !name) return items;

          items.push({ id: community.id, name });
          return items;
        }, []);

        setCommunities(options);
      } catch (error) {
        console.log("Failed to load community data.", error);
        setCommunities([]);
      }
    };

    fetchCommunities();
  }, [countrySlug]);

  useEffect(() => {
    if (!communities.length) return;

    let matchedCommunityId = 0;

    if (
      communityId &&
      communities.some((community) => community.id === Number(communityId))
    ) {
      matchedCommunityId = Number(communityId);
    } else if (communityName) {
      const normalizedTarget = normalizeCommunityName(communityName);
      const matchedCommunity = communities.find((community) => {
        const normalizedCommunity = normalizeCommunityName(community.name);
        return (
          normalizedCommunity === normalizedTarget ||
          normalizedCommunity.includes(normalizedTarget) ||
          normalizedTarget.includes(normalizedCommunity)
        );
      });

      matchedCommunityId = matchedCommunity?.id || 0;
    }

    setFormData((prev) => ({
      ...prev,
      community_area_id: matchedCommunityId || prev.community_area_id || 0,
    }));
  }, [communities, communityId, communityName]);

  useEffect(() => {
    if (isPopupVisible) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isPopupVisible]);

  const togglePopup = () => setPopupVisible(!isPopupVisible);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "community_area_id" ? Number(value) : value,
    });
    setErrors({ ...errors, [name]: "" });
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData({
      ...formData,
      [name]: checked,
    });
    setErrors({ ...errors, [name]: "" });
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (
      formData.email.trim() &&
      (!formData.email.includes("@") || !formData.email.includes("."))
    )
      newErrors.email = "Invalid email address";
    if (!formData.phone_no.trim())
      newErrors.phone_no = "Phone number is required";
    if (formData.phone_no.length < 6)
      newErrors.phone_no = "Phone number is too short";
    if (!formData.community_area_id)
      newErrors.community_area_id = "Area is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    const payload = {
      community_area_id: formData.community_area_id,
      type: formData.type,
      frequency: formData.frequency,
      name: formData.name,
      email: formData.email,
      country_code: formData.country_code,
      phone_no: formData.phone_no,
      has_whatsapp: formData.has_whatsapp,
    };

    try {
      const response = await Fetch("alert", {
        method: "POST",
        body: JSON.stringify(payload),
        headers: {
          "Content-Type": "application/json",
        },
      });

      let parsedResponse;
      try {
        parsedResponse = typeof response === "string" ? JSON.parse(response) : response;
      } catch (error) {
        console.log("Error parsing response:", error);
        toast.error("An error occurred while processing the response.");
        return;
      }

      if (parsedResponse?.message) {
        if (parsedResponse.message === "Alert created successfully.") {
          toast.success("Alert created successfully.");
          console.log("Success Response:", parsedResponse);
          setFormData({
            type: "drop_price",
            community_area_id: formData.community_area_id,
            frequency: "daily",
            name: "",
            email: "",
            country_code: "+971",
            phone_no: "",
            has_whatsapp: true,
          });
          setPopupVisible(false);
        } else if (parsedResponse.message === "You are already subscribed to this alert.") {
          toast.error("You are already subscribed to this alert.");
          console.log("Already subscribed:", parsedResponse);
        } else {
          toast.error(parsedResponse.message || "Unknown error occurred.");
          console.log("Unexpected Response:", parsedResponse);
        }
      } else {
        toast.error("Unexpected error occurred. Please try again.");
        console.log("Invalid Response:", parsedResponse);
      }


    } catch (error: unknown) {
      toast.error("Failed to create alert. Please try again.");
      setServerError((error as Error).message);
      console.log("Error Details:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={togglePopup}
        className={buttonClassName || "flex justify-center gap-2 items-center shadow-md text-base bg-primary text-white backdrop-blur-md isolation-auto border-gray-50 before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-[7px] overflow-hidden rounded-lg group"}
      >

        Track Price Drops
      </button>

      {isPopupVisible && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gray-700 bg-opacity-70 p-4">
          <div className="bg-white rounded-2xl w-[600px] max-w-[95vw] shadow-lg relative">
            <div className="bg-gradient-to-b from-[#FFFFFF] to-[#DCF1FC] h-full md:h-[160px] p-5 relative rounded-t-2xl">
              <button
                onClick={togglePopup}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 rounded-full border-[2px] border-gray-500"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  className="w-6 h-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              <h2 className="mr-10 mb-3 text-xl font-semibold">
                Get Alerts When Prices Drop on High-ROI Properties
              </h2>
              <p className="relative z-10 inline-block max-w-[390px] rounded-xl bg-white/75 px-4 py-2 text-sm font-medium text-[#35507A] shadow-[0_10px_30px_rgba(53,80,122,0.18)] backdrop-blur-sm">
                Save up to 15-20% on undervalued properties before the wider market catches on.
              </p>
              <Image
                src={"/assets/images/alert.png"}
                alt="vector image"
                width={560}
                height={69}
                className="absolute bottom-0 left-5"
              />
            </div>
            <form onSubmit={handleSubmit} className="p-5">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Set Alert
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full p-2 mt-2 border border-gray-300 rounded-md"
                  >
                    <option value="new_property">New Property</option>
                    <option value="drop_price">Price Drop</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Select Area
                  </label>
                  <select
                    name="community_area_id"
                    value={formData.community_area_id}
                    onChange={handleChange}
                    className="w-full p-2 mt-2 border border-gray-300 rounded-md"
                  >
                    <option value={0}>Select Area</option>
                    {communities.map((community) => (
                      <option key={community.name} value={community.id}>
                        {community.name}
                      </option>
                    ))}
                  </select>
                  {errors.community_area_id && <p className="text-red-500 text-xs">{errors.community_area_id}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Receive Updates
                  </label>
                  <select
                    name="frequency"
                    value={formData.frequency}
                    onChange={handleChange}
                    className="w-full p-2 mt-2 border border-gray-300 rounded-md"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full p-2 mt-2 border border-gray-300 rounded-md"
                    placeholder="Your Name"
                  />
                  {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-2 mt-2 border border-gray-300 rounded-md"
                    placeholder="Your Email (Optional)"
                  />
                  {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Contact No.
                  </label>
                  <div className="flex items-center">
                    <select
                      name="country_code"
                      value={formData.country_code}
                      onChange={handleChange}
                      className=" w-5/12  p-[9px] mt-2 border border-gray-300 border-r-0 rounded-r-none rounded-md"
                    >
                      {isLoadingCountryCodes ? (
                        <option disabled>Loading country codes...</option>
                      ) : errorCountryCodes ? (
                        <option disabled>Failed to load country codes.</option>
                      ) : (
                        countryCodes?.map((country) => (
                          <option key={country.id} value={country.phone_code}>
                            {country.phone_code} {" - "}
                            {country.name}
                          </option>
                        ))
                      )}
                      {countryCodes?.map((country) => (
                        <option key={country.id} value={country.phone_code}>
                          {country.phone_code} {" - "}
                          {country.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      name="phone_no"
                      value={formData.phone_no}
                      onChange={handleChange}
                      className="w-full p-2 mt-2 border border-gray-300 rounded-md border-r-0 rounded-l-none"
                      placeholder="Your Contact"
                    />
                    {errors.phone_no && <p className="text-red-500 text-xs">{errors.phone_no}</p>}
                  </div>
                </div>
              </div>

              <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <label
                    htmlFor="has_whatsapp"
                    className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-800"
                  >
                    <input
                      id="has_whatsapp"
                      type="checkbox"
                      name="has_whatsapp"
                      checked={formData.has_whatsapp}
                      onChange={handleCheckboxChange}
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span>This number is on WhatsApp</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-fit rounded-md bg-primary px-5 py-2 text-base text-white"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Track Price Drops"}
                </button>
              </div>

              <p className="mt-3 text-sm text-[#6B7280]">
                No spam. Only high-potential deals.
              </p>
            </form>

            {serverError && (
              <p className="text-red-500 text-xs mt-2">{serverError}</p>
            )}
          </div>
        </div>
      , document.body)}
    </div>
  );
};

export default CreateAlertPopup;


