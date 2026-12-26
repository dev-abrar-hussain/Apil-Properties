"use client";
import { getCountryCodes } from "@/server/country-code";
import { Fetch } from "@/utils/fetch";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import { toast } from "react-toastify";

interface FormData {
  bookingProperty: string;
  dateTime: string;
  mode: string;
  bookedBy: string;
  email: string;
  contactNo: string;
  countryCode: string;
}

export default function BookLiveRequestForm({
  property_id,
  property_name,
  btn_text,
}: {
  property_id: number;
  property_name: string;
  btn_text?: string;
}) {
  const {
    data: countryCodes,
    isLoading: isLoadingCountryCodes,
    error: errorCountryCodes,
  } = useQuery({
    queryKey: ["CountryCodes"],
    queryFn: getCountryCodes,
  });

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    bookingProperty: property_name,
    dateTime: "",
    mode: "",
    bookedBy: "",
    email: "",
    contactNo: "",
    countryCode: "+971",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.bookedBy.trim()) newErrors.bookedBy = "الاسم مطلوب";
    if (!formData.email.includes("@") || !formData.email.includes("."))
      newErrors.email = "يرجى إدخال بريد إلكتروني صحيح";
    if (!formData.contactNo.trim()) newErrors.contactNo = "رقم الهاتف مطلوب";
    if (formData.contactNo.length < 6)
      newErrors.contactNo = "رقم الهاتف قصير جداً";
    if (!formData.dateTime) newErrors.dateTime = "التاريخ والوقت مطلوبان";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const togglePopup = () => {
    setIsOpen(!isOpen);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Prepare the payload for API
    const payload = {
      property_id: property_id,
      schedule_date: formData.dateTime.split("T")[0],
      schedule_time: formData.dateTime.split("T")[1],
      view_mode: "online",
      name: formData.bookedBy,
      email: formData.email,
      country_code: formData.countryCode,
      phone_no: formData.contactNo,
    };

    try {
      const response = (await Fetch("book-live-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })) as { success: boolean; message: string };

      if (!response.success) {
        throw new Error(response.message);
      }

      toast.success("تم إرسال طلب المشاهدة بنجاح.");
      setFormData({
        bookingProperty: property_name,
        dateTime: "",
        mode: "",
        bookedBy: "",
        email: "",
        contactNo: "",
        countryCode: "+971",
      });
    } catch (error: unknown) {
      toast.error("فشل إرسال الطلب. يرجى المحاولة مرة أخرى.");
      setServerError((error as Error).message);
    } finally {
      setIsOpen(false);
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {btn_text ? (
        <>
          <button
            onClick={togglePopup}
            className="flex justify-center gap-2 items-center shadow-md  md:text-sm text-xs bg-primary text-white backdrop-blur-md isolation-auto before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary hover:text-gray-50 before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-2 py-3 md:px-4 md:py-3 overflow-hidden rounded-lg group"
          >
            {btn_text}
          </button>
        </>
      ) : (
        <>
          <button
            onClick={togglePopup}
            className="flex justify-center gap-2 items-center shadow-md  md:text-sm text-xs bg-primary text-white backdrop-blur-md isolation-auto before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary hover:text-gray-50 before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-2 py-3 md:px-4 md:py-3 overflow-hidden rounded-lg group"
          >
            {}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="29.996"
              height="20.003"
              viewBox="0 0 29.996 20.003"
              className="size-4 md:w-[29.995px] md:h-[20.003px]"
            >
              <path
                id="Video"
                d="M-14696.436,10A3.66,3.66,0,0,1-14700,6.275V-6.275a3.66,3.66,0,0,1,3.563-3.726h14.871A3.637,3.637,0,0,1-14678-6.275V6.275a3.66,3.66,0,0,1-3.563,3.726Zm23.519-3.272L-14678,3.793V-3.781l5.051-2.937a1.621,1.621,0,0,1,.554-.229A1.951,1.951,0,0,1-14670-5.054V5.032a1.994,1.994,0,0,1-.258.978,1.942,1.942,0,0,1-1.679.99A1.922,1.922,0,0,1-14672.917,6.729Z"
                transform="translate(14699.999 10.001)"
                fill="#fff"
              />
            </svg>
            احجز مشاهدة مباشرة
          </button>
        </>
      )}

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
          <div
            className="bg-white w-full md:w-[950px] rounded-2xl flex"
            dir="rtl"
          >
            <div className="w-[36%] hidden sm:block">
              <Image
                src={"/assets/images/project.png"}
                alt="صورة المشروع"
                width={350}
                height={320}
                className="h-[440px] rounded-r-2xl rounded-l-none object-cover"
              />
            </div>
            <div className="w-full md:w-[63%] p-7">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-[32px] text-black font-semibold">
                  احجز مشاهدة مباشرة
                </h2>
                <button
                  onClick={togglePopup}
                  className="text-gray-500 text-2xl"
                  aria-label="إغلاق"
                >
                  &times;
                </button>
              </div>
              <form onSubmit={handleSubmit} className="pt-6">
                <div className="mb-4">
                  <label
                    htmlFor="bookingProperty"
                    className="block text-sm font-medium text-gray-700"
                  >
                    العقار المحجوز
                  </label>
                  <input
                    type="text"
                    id="bookingProperty"
                    name="bookingProperty"
                    value={formData.bookingProperty}
                    onChange={handleChange}
                    className="mt-1 p-2 w-full border rounded-md"
                    readOnly
                  />
                </div>
                <div className="flex gap-5 mb-4">
                  <div className="w-1/2">
                    <label
                      htmlFor="dateTime"
                      className="block text-sm font-medium text-gray-700"
                    >
                      التاريخ والوقت
                    </label>
                    <input
                      type="datetime-local"
                      id="dateTime"
                      name="dateTime"
                      value={formData.dateTime}
                      onChange={handleChange}
                      className="mt-1 p-2 w-full border rounded-md"
                    />
                    {errors.dateTime && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.dateTime}
                      </p>
                    )}
                  </div>
                  <div className="w-1/2">
                    <label
                      htmlFor="bookedBy"
                      className="block text-sm font-medium text-gray-700"
                    >
                      الحجز بواسطة
                    </label>
                    <input
                      type="text"
                      id="bookedBy"
                      name="bookedBy"
                      value={formData.bookedBy}
                      onChange={handleChange}
                      className="mt-1 p-2 w-full border rounded-md"
                      placeholder="اسمك"
                    />
                    {errors.bookedBy && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.bookedBy}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-5 mb-4">
                  <div className="w-1/2">
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700"
                    >
                      البريد الإلكتروني
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="mt-1 p-2 w-full border rounded-md"
                      placeholder="البريد الإلكتروني"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                  <div className="w-1/2">
                    <label
                      htmlFor="contactNo"
                      className="block text-sm font-medium text-gray-700"
                    >
                      رقم التواصل
                    </label>
                    <div className="flex">
                      <select
                        name="countryCode"
                        value={formData.countryCode}
                        onChange={handleChange}
                        className="mt-1 block w-5/12 border border-gray-300 rounded-e shadow-sm py-2 px-3 sm:text-sm"
                      >
                        {isLoadingCountryCodes ? (
                          <option disabled>جاري تحميل رموز الدول...</option>
                        ) : errorCountryCodes ? (
                          <option disabled>فشل تحميل رموز الدول.</option>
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
                        name="contactNo"
                        type="tel"
                        placeholder="أدخل رقم التواصل"
                        value={formData.contactNo}
                        onChange={handleChange}
                        className={`mt-1 block w-7/12 border border-gray-300 rounded-s shadow-sm py-2 px-3 sm:text-sm ${
                          errors.contactNo ? "border-2 border-red-500" : ""
                        }`}
                      />
                    </div>
                    {errors.contactNo && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.contactNo}
                      </p>
                    )}
                  </div>
                </div>
                {serverError && (
                  <p className="text-red-500 text-xs mt-1">{serverError}</p>
                )}
                <button
                  type="submit"
                  className="bg-primary text-white py-2 px-4 rounded-md w-fit"
                  disabled={isSubmitting}
                >
                  احجز الآن
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
