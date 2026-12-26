"use client";
import { getCountryCodes } from "@/server/country-code";
import { Fetch } from "@/utils/fetch";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { toast } from "react-toastify";
import t from "@/utils/translate";

const QuotationRequestForm = ({ source }: { source: string }) => {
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

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim())
      newErrors.name =
        t("contact.form_name_label") + " " + t("contact.form_error");
    if (!formData.email.includes("@") || !formData.email.includes("."))
      newErrors.email =
        t("contact.form_email_label") + " " + t("contact.form_error");
    if (!formData.phoneNumber.trim())
      newErrors.phoneNumber =
        t("contact.form_phone_label") + " " + t("contact.form_error");
    if (formData.phoneNumber.length < 6)
      newErrors.phoneNumber =
        t("contact.form_phone_label") + " " + t("contact.form_error");
    if (!formData.message.trim())
      newErrors.message =
        t("contact.form_message_label") + " " + t("contact.form_error");
    if (formData.message.length < 10)
      newErrors.message =
        t("contact.form_message_label") + " " + t("contact.form_error");

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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
      source: source,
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

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="text-sm text-[#CCCCCC] py-3">
            {t("contact.form_name_label")}
          </label>
          <input
            name="name"
            type="text"
            placeholder="اسمك"
            value={formData.name}
            onChange={handleChange}
            className={`rounded-lg bg-white h-12 w-full p-4 text-black ${
              errors.name ? "border-2 border-red-500" : ""
            }`}
          />
          {errors.name && (
            <p className="text-red-500 text-xs mt-1">{errors.name}</p>
          )}
        </div>

        <div>
          <label className="text-sm text-[#CCCCCC] py-3">
            {t("contact.form_email_label")}
          </label>
          <input
            name="email"
            type="email"
            placeholder={t("contact.form_email_label")}
            value={formData.email}
            onChange={handleChange}
            className={`rounded-lg bg-white h-12 w-full p-4 text-black ${
              errors.email ? "border-2 border-red-500" : ""
            }`}
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email}</p>
          )}
        </div>

        <div>
          <label className="text-sm text-[#CCCCCC] py-3">
            {t("contact.form_phone_label")}
          </label>
          <div className="flex items-center bg-white rounded-lg overflow-hidden h-12">
            <select
              name="countryCode"
              value={formData.countryCode}
              onChange={handleChange}
              className="h-full w-5/12 px-4 bg-white text-gray-700 border-none"
            >
              {isLoadingCountryCodes ? (
                <option disabled>
                  {t("contact.loading_country_codes") ||
                    "جاري تحميل رموز الدول..."}
                </option>
              ) : errorCountryCodes ? (
                <option disabled>
                  {t("contact.failed_country_codes") ||
                    "Failed to load country codes."}
                </option>
              ) : (
                countryCodes?.map((country) => (
                  <option
                    key={country.id}
                    value={country.phone_code}
                    className="w-7/12"
                  >
                    {country.phone_code} {" - "}
                    {country.name}
                  </option>
                ))
              )}
            </select>
            <div className="w-px h-[60%] bg-gray-300"></div>
            <input
              name="phoneNumber"
              type="tel"
              placeholder={t("contact.form_phone_label")}
              value={formData.phoneNumber}
              onChange={handleChange}
              className={`flex-1 h-full px-4 text-gray-700 bg-white rounded-r-lg ${
                errors.phoneNumber ? "border-2 border-red-500" : ""
              }`}
            />
          </div>
          {errors.phoneNumber && (
            <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>
          )}
        </div>

        <div>
          <label className="text-sm text-[#CCCCCC] py-3">
            {t("contact.form_message_label")}
          </label>
          <textarea
            name="message"
            rows={6}
            placeholder={t("contact.form_message_label")}
            value={formData.message}
            onChange={handleChange}
            className={`rounded-lg bg-white h-32 w-full p-4 text-black ${
              errors.message ? "border-2 border-red-500" : ""
            }`}
          />
          {errors.message && (
            <p className="text-red-500 text-xs mt-1">{errors.message}</p>
          )}
        </div>

        {serverError && (
          <p className="text-red-500 text-xs mt-1">{serverError}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-[#C2A349] text-white text-center text-sm font-bold py-4 px-10 rounded-[6px] shadow-md transition-all hover:bg-[#b2913e] disabled:opacity-50"
        >
          {isSubmitting
            ? t("contact.form_button") + "..."
            : t("contact.form_button")}
        </button>
      </form>
    </div>
  );
};

export default QuotationRequestForm;
