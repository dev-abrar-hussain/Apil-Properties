"use client";
import { getCountryCodes } from "@/server/country-code";
import { Fetch } from "@/utils/fetch";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import { toast } from "react-toastify";

interface PopupImageProps {
  floor_plan_image: string; // Expecting a string here
}

const PopupImage: React.FC<PopupImageProps> = ({ floor_plan_image }) => {
  const {
    data: countryCodes,
    isLoading: isLoadingCountryCodes,
    error: errorCountryCodes,
  } = useQuery({
    queryKey: ["CountryCodes"],
    queryFn: getCountryCodes,
  });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    countryCode: "+971",
    phoneNumber: "",
    message: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) newErrors.name = "الاسم مطلوب";
    if (!formData.email.includes("@") || !formData.email.includes("."))
      newErrors.email = "يرجى إدخال بريد إلكتروني صحيح";
    if (!formData.phoneNumber.trim())
      newErrors.phoneNumber = "رقم التواصل مطلوب";
    if (formData.phoneNumber.length < 6)
      newErrors.phoneNumber = "رقم التواصل قصير جداً";
    if (!formData.message.trim()) newErrors.message = "الرسالة مطلوبة";
    if (formData.message.length < 10)
      newErrors.message = "يجب أن تكون الرسالة 10 أحرف على الأقل";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const togglePopup = () => {
    setIsOpen(!isOpen);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Combine country code and phone number in the desired format
    const payload = {
      source: "Floor Plan popup",
      name: formData.name,
      email: formData.email,
      country_code: formData.countryCode,
      phone_no: formData.phoneNumber,
      message: formData.message,
    };

    try {
      const response = (await Fetch("project-inquiry", {
        method: "POST",
        body: JSON.stringify(payload),
      })) as { success: boolean; message: string };

      if (!response.success) {
        throw new Error(response.message);
      }

      toast.success("تم إرسال الاستفسار بنجاح.");
      setFormData({
        name: "",
        email: "",
        countryCode: "+971",
        phoneNumber: "",
        message: "",
      });
    } catch (error: unknown) {
      toast.error("فشل إرسال الاستفسار. يرجى المحاولة مرة أخرى.");
      setServerError((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };
  const baseUrl = "https://d2vz8s9a2x55ru.cloudfront.net";

  return (
    <>
      {floor_plan_image ? (
        <>
          {/* <button
            onClick={togglePopup}
            className={
              btn_class
                ? btn_class
                : "text-xs sm:text-sm text-white bg-primary py-2 px-3 sm:py-3 sm:px-[22px] rounded-md hover:bg-primary whitespace-nowrap"
            }
          >
            {btn_text}
          </button> */}

          <Image
            src={
              floor_plan_image
                ? `${baseUrl}/${floor_plan_image}`
                : "/assets/images/floorplan1.png"
            }
            alt="Floor plan Image"
            width={840}
            height={390}
            className="rounded-t-[20px] h-[390px] cursor-pointer"
            onClick={togglePopup}
          />
        </>
      ) : (
        <>
          <button
            onClick={togglePopup}
            className="shadow-2xl px-[12px] md:px-[22px] py-[6px] md:py-3 bg-primary text-xs md:text-sm text-white rounded-md flex gap-[10px] items-center"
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
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[200] flex justify-center md:items-center p-4 sm:p-6 md:p-8 overflow-auto">
          <div className="bg-white w-full md:w-[650px] rounded-2xl flex flex-col md:flex-row overflow-hidden">
            <div className="w-full p-5 md:p-7">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl md:text-[28px] md:leading-8 text-black font-semibold">
                  أدخل بياناتك لعرض مخطط الطابق
                </h2>
                <button
                  onClick={togglePopup}
                  className="text-gray-500 text-2xl"
                >
                  &times;
                </button>
              </div>
              <form onSubmit={handleSubmit} className="pt-2 md:pt-6">
                <div className="mb-4">
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="اسمك"
                    value={formData.name}
                    onChange={handleChange}
                    className={`mt-1 p-2 w-full border rounded-md ${
                      errors.name ? "border-2 border-red-500" : ""
                    }`}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                  )}
                </div>
                {/* row 2 */}
                <div className="flex flex-col md:flex-row gap-5 mb-4">
                  <div className="w-full md:w-1/2">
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
                      className={`mt-1 p-2 w-full border rounded-md ${
                        errors.email ? "border-2 border-red-500" : ""
                      }`}
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                  <div className="w-full md:w-1/2">
                    <label
                      htmlFor="phoneNumber"
                      className="block text-sm font-medium text-gray-700"
                    >
                      رقم التواصل
                    </label>
                    <div className="flex">
                      <select
                        name="countryCode"
                        value={formData.countryCode}
                        onChange={handleChange}
                        className="mt-1 block w-5/12 text-black border border-gray-300 rounded-s shadow-sm py-2 px-3 sm:text-sm"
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
                      </select>
                      <input
                        name="phoneNumber"
                        type="tel"
                        placeholder="557483 650 021"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        className={`mt-1 block w-7/12 border border-gray-300 rounded-e shadow-sm py-2 px-3 sm:text-sm ${
                          errors.contactNo ? "border-2 border-red-500" : ""
                        }`}
                      />
                    </div>
                    {errors.phoneNumber && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.phoneNumber}
                      </p>
                    )}
                  </div>
                </div>
                {/* message */}
                <div className="mb-4">
                  <label
                    htmlFor="bookingProperty"
                    className="block text-sm font-medium text-gray-700"
                  >
                    رسالتك
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={handleChange}
                    name="message"
                    id=""
                    className={`mt-1 p-2 w-full border rounded-md ${
                      errors.message ? "border-2 border-red-500" : ""
                    }`}
                  >
                    {errors.message && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.message}
                      </p>
                    )}
                  </textarea>
                </div>
                {/* button */}
                {serverError && (
                  <p className="text-red-500 text-xs mt-1">{serverError}</p>
                )}
                <button
                  type="submit"
                  className="bg-primary text-white py-2 px-4 rounded-md w-fit"
                  disabled={isSubmitting}
                >
                  عرض المخططات
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default PopupImage;
