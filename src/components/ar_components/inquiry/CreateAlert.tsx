"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Fetch } from "@/utils/fetch";
import { FetchAr } from "@/utils/fetchAr";
import { getCountryCodes } from "@/server/country-code";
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
          locale: "ar",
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

  const togglePopup = () => setPopupVisible((prev) => !prev);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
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

    if (!formData.name.trim()) newErrors.name = "الاسم مطلوب";
    if (
      formData.email.trim() &&
      (!formData.email.includes("@") || !formData.email.includes("."))
    ) {
      newErrors.email = "يرجى إدخال بريد إلكتروني صحيح";
    }
    if (!formData.phone_no.trim()) {
      newErrors.phone_no = "رقم التواصل مطلوب";
    }
    if (formData.phone_no.length < 6) {
      newErrors.phone_no = "رقم التواصل قصير جداً";
    }
    if (!formData.community_area_id) {
      newErrors.community_area_id = "المنطقة مطلوبة";
    }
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

      const parsedResponse =
        typeof response === "string" ? JSON.parse(response) : response;

      if (parsedResponse?.message === "Alert created successfully.") {
        toast.success("تم إنشاء التنبيه بنجاح.");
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
      } else if (
        parsedResponse?.message === "You are already subscribed to this alert."
      ) {
        toast.error("أنت مشترك بالفعل في هذا التنبيه.");
      } else {
        toast.error(parsedResponse?.message || "حدث خطأ غير متوقع.");
      }
    } catch (error: unknown) {
      toast.error("فشل إنشاء التنبيه. يرجى المحاولة مرة أخرى.");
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
        className={
          buttonClassName ||
          "relative z-10 flex items-center justify-center gap-2 overflow-hidden rounded-lg bg-primary px-4 py-[7px] text-base text-white shadow-md before:absolute before:-left-full before:-z-10 before:aspect-square before:w-full before:rounded-md before:bg-secondary before:transition-all before:duration-700 before:hover:left-0 before:hover:w-full before:hover:scale-150 group"
        }
      >
        تتبّع انخفاض الأسعار
      </button>

      {isPopupVisible &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gray-700/70 p-4">
            <div className="relative w-[600px] max-w-[95vw] rounded-2xl bg-white shadow-lg">
              <div className="relative h-full rounded-t-2xl bg-gradient-to-b from-[#FFFFFF] to-[#DCF1FC] p-5 md:h-[160px]">
                <button
                  onClick={togglePopup}
                  className="absolute left-4 top-4 rounded-full border-[2px] border-gray-500 text-gray-500 hover:text-gray-800"
                  aria-label="إغلاق"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    className="h-6 w-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>

                <h2 className="mb-3 ml-10 text-xl font-semibold leading-8">
                  احصل على تنبيهات عند انخفاض أسعار العقارات ذات العائد المرتفع
                </h2>
                <p className="relative z-10 inline-block max-w-[390px] rounded-xl bg-white/75 px-4 py-2 text-sm font-medium text-[#35507A] shadow-[0_10px_30px_rgba(53,80,122,0.18)] backdrop-blur-sm">
                  وفر حتى 15-20% في العقارات المقومة بأقل من قيمتها قبل أن ينتبه
                  إليها السوق الأوسع.
                </p>
                <Image
                  src="/assets/images/alert.png"
                  alt="صورة التنبيه"
                  width={560}
                  height={69}
                  className="absolute bottom-0 left-5"
                />
              </div>

              <form onSubmit={handleSubmit} className="p-5">
                <div className="mb-6 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      نوع التنبيه
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      className="mt-2 w-full rounded-md border border-gray-300 p-2"
                    >
                      <option value="new_property">عقار جديد</option>
                      <option value="drop_price">انخفاض السعر</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      اختر المنطقة
                    </label>
                    <select
                      name="community_area_id"
                      value={formData.community_area_id}
                      onChange={handleChange}
                      className="mt-2 w-full rounded-md border border-gray-300 p-2"
                    >
                      <option value={0}>اختر المنطقة</option>
                      {communities.map((community) => (
                        <option key={community.name} value={community.id}>
                          {community.name}
                        </option>
                      ))}
                    </select>
                    {errors.community_area_id && (
                      <p className="text-xs text-red-500">
                        {errors.community_area_id}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mb-6 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      استلام التحديثات
                    </label>
                    <select
                      name="frequency"
                      value={formData.frequency}
                      onChange={handleChange}
                      className="mt-2 w-full rounded-md border border-gray-300 p-2"
                    >
                      <option value="daily">يومي</option>
                      <option value="weekly">أسبوعي</option>
                      <option value="monthly">شهري</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      الاسم
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="mt-2 w-full rounded-md border border-gray-300 p-2"
                      placeholder="اسمك"
                    />
                    {errors.name && (
                      <p className="text-xs text-red-500">{errors.name}</p>
                    )}
                  </div>
                </div>

                <div className="mb-6 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      البريد الإلكتروني (اختياري)
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="mt-2 w-full rounded-md border border-gray-300 p-2"
                      placeholder="بريدك الإلكتروني (اختياري)"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-500">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      رقم التواصل
                    </label>
                    <div className="flex items-center">
                      <select
                        name="country_code"
                        value={formData.country_code}
                        onChange={handleChange}
                        className="mt-2 w-5/12 rounded-md rounded-r-none border border-gray-300 border-r-0 p-[9px]"
                      >
                        {isLoadingCountryCodes ? (
                          <option disabled>جاري تحميل رموز الدول...</option>
                        ) : errorCountryCodes ? (
                          <option disabled>فشل تحميل رموز الدول.</option>
                        ) : (
                          countryCodes?.map((country) => (
                            <option key={country.id} value={country.phone_code}>
                              {country.phone_code} {" - "} {country.name}
                            </option>
                          ))
                        )}
                      </select>
                      <input
                        type="tel"
                        name="phone_no"
                        value={formData.phone_no}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-md rounded-l-none border border-gray-300 border-r-0 p-2"
                        placeholder="رقم التواصل"
                      />
                    </div>
                    {errors.phone_no && (
                      <p className="text-xs text-red-500">{errors.phone_no}</p>
                    )}
                  </div>
                </div>

                <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <label
                      htmlFor="has_whatsapp_ar"
                      className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-800"
                    >
                      <input
                        id="has_whatsapp_ar"
                        type="checkbox"
                        name="has_whatsapp"
                        checked={formData.has_whatsapp}
                        onChange={handleCheckboxChange}
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <span>هذا الرقم على واتساب</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-fit rounded-md bg-primary px-5 py-2 text-base text-white"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "جارٍ الإرسال..." : "تتبّع انخفاض الأسعار"}
                  </button>
                </div>

                <p className="mt-3 text-sm text-[#6B7280]">
                  بدون إزعاج. فقط الفرص ذات القيمة العالية.
                </p>
              </form>

              {serverError && (
                <p className="mt-2 text-xs text-red-500">{serverError}</p>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default CreateAlertPopup;
