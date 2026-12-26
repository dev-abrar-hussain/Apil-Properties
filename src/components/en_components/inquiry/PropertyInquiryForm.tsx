"use client";
import { getCountryCodes } from "@/server/country-code";
import { Fetch } from "@/utils/fetch";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { toast } from "react-toastify";

const PropertyInquiryForm = ({
  source,
  propertyId,
  useParagraphTags = false,
}: {
  source: string;
  propertyId: number;
  useParagraphTags?: boolean;
}) => {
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
  const EyebrowTag = useParagraphTags ? "p" : "h3";
  const TitleTag = useParagraphTags ? "p" : "h2";
  // const [serverError, setServerError] = useState<string | null>(null);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.includes("@") || !formData.email.includes("."))
      newErrors.email = "Invalid email address";
    if (!formData.phoneNumber.trim())
      newErrors.phoneNumber = "Phone number is required";
    if (formData.phoneNumber.length < 6)
      newErrors.phoneNumber = "Phone number is too short";
    if (!formData.message.trim()) newErrors.message = "Message cannot be empty";
    if (formData.message.length < 10)
      newErrors.message = "Message should be at least 10 characters";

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
    // setServerError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    const payload = {
      source: source,
      property_id: propertyId,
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

      toast.success("Inquiry submitted successfully.");
      setFormData({
        name: "",
        email: "",
        countryCode: "+971",
        phoneNumber: "",
        message: "",
      });
    } catch (error: unknown) {
      toast.error("Failed to submit inquiry. Please try again.");
      console.error("Error submitting inquiry:", error);
      // setServerError((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="relative max-w-md mx-auto border border-gray-200 rounded-lg shadow-md p-6 mt-5"
      style={{
        background: "#F6F9FF 0% 0% no-repeat padding-box",
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="60"
        height="60"
        viewBox="0 0 60 60"
        className="absolute top-5 right-5"
      >
        <g id="Enquiry" transform="translate(-0.5)" opacity="0.5">
          <rect
            id="Rectangle_16171"
            data-name="Rectangle 16171"
            width="54"
            height="35"
            rx="3"
            transform="translate(0.5 0)"
            fill="#e57e25"
          />
          <path
            id="Path_100119"
            data-name="Path 100119"
            d="M31,0H2.94A2.954,2.954,0,0,0,0,2.967v28.7a2.971,2.971,0,0,0,1.089,2.3L1.213,34Z"
            transform="translate(0.5)"
            fill="#f29c1f"
          />
          <path
            id="Path_100127"
            data-name="Path 100127"
            d="M0,0H28.06A2.954,2.954,0,0,1,31,2.967v28.7a2.971,2.971,0,0,1-1.089,2.3L29.787,34Z"
            transform="translate(23.5)"
            fill="#f29c1f"
          />
          <path
            id="Path_100120"
            data-name="Path 100120"
            d="M50.83,0H3.17A3.212,3.212,0,0,0,0,3.253V4.5L22.873,20.682a7.119,7.119,0,0,0,8.254,0L54,4.5V3.253A3.212,3.212,0,0,0,50.83,0Z"
            transform="translate(0.5)"
            fill="#f0c419"
          />
          <path
            id="Path_100121"
            data-name="Path 100121"
            d="M109.07,417.037a.949.949,0,0,1-.891-.631.968.968,0,0,1,.28-1.064l13.1-11.034a.939.939,0,0,1,1.336.116.969.969,0,0,1-.114,1.353l-13.1,11.034A.937.937,0,0,1,109.07,417.037Z"
            transform="translate(-95.35 -357.037)"
            fill="#ff5364"
          />
          <path
            id="Path_100122"
            data-name="Path 100122"
            d="M198.764,459.72a.841.841,0,0,1-.555-1.474l5.135-4.32a.841.841,0,0,1,1.109,1.266l-5.135,4.32A.838.838,0,0,1,198.764,459.72Z"
            transform="translate(-178.332 -401.217)"
            fill="#35acef"
          />
          <path
            id="Path_100123"
            data-name="Path 100123"
            d="M239.6,212.016l5.948,14.248,10.867-16.3,15.277-14.557Z"
            transform="translate(-211.202 -172.377)"
            fill="#285680"
          />
          <path
            id="Path_100124"
            data-name="Path 100124"
            d="M208.177,194.516,176.824,212.8l-9.225-2.393Z"
            transform="translate(-147.688 -171.592)"
            fill="#7ed0fc"
          />
          <path
            id="Path_100125"
            data-name="Path 100125"
            d="M305.172,297.138l-15.1,18.869,1.782-10.807Z"
            transform="translate(-255.724 -262.119)"
            fill="#35acef"
          />
          <path
            id="Path_100126"
            data-name="Path 100126"
            d="M329.554,195.142c.009-.027.02-.047,0-.027l-24.362,20.078,15.092,4.108Z"
            transform="translate(-269.065 -172.113)"
            fill="#7ed0fc"
          />
        </g>
      </svg>
      {/* Form Header */}
      <div className="mb-4">
        <EyebrowTag className="text-sm text-[#999999]">
          Ready for your new home?
        </EyebrowTag>
        <TitleTag className="text-[22px] leading-6 font-bold text-black">
          Send us an Inquiry
        </TitleTag>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        {/* Full Name */}
        <div className="mb-4">
          <label
            className="block text-sm font-medium text-gray-700"
            htmlFor="fullName"
          >
            Full Name
          </label>
          <input
            name="name"
            type="text"
            placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
            className={`mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm${
              errors.name ? "border-2 border-red-500" : ""
            }`}
          />
          {errors.name && (
            <p className="text-red-500 text-xs mt-1">{errors.name}</p>
          )}
        </div>

        {/* Email Address */}
        <div className="mb-4">
          <label
            className="block text-sm font-medium text-gray-700"
            htmlFor="email"
          >
            Email Address
          </label>
          <input
            name="email"
            type="email"
            placeholder="your@email.com"
            value={formData.email}
            onChange={handleChange}
            className={`mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
              errors.email ? "border-2 border-red-500" : ""
            }`}
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email}</p>
          )}
        </div>

        {/* Contact Number */}
        <div className="mb-4">
          <label
            className="block text-sm font-medium text-gray-700"
            htmlFor="contactNumber"
          >
            Contact No.
          </label>
          <div className="flex">
            <select
              name="countryCode"
              value={formData.countryCode}
              onChange={handleChange}
              className="mt-1 block w-5/12 border border-gray-300 rounded-s shadow-sm py-2 px-3 sm:text-sm"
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
              name="phoneNumber"
              type="tel"
              placeholder="557483 650 021"
              value={formData.phoneNumber}
              onChange={handleChange}
              className={`mt-1 block w-7/12 border border-gray-300 rounded-e shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                errors.phoneNumber ? "border-2 border-red-500" : ""
              }`}
            />
          </div>
          {errors.phoneNumber && (
            <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>
          )}
        </div>

        {/* Message */}
        <div className="mb-4">
          <label
            className="block text-sm font-medium text-gray-700"
            htmlFor="message"
          >
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            placeholder="Write your message here.."
            value={formData.message}
            onChange={handleChange}
            className={`mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm${
              errors.message ? "border-2 border-red-500" : ""
            }`}
          />
          {errors.message && (
            <p className="text-red-500 text-xs mt-1">{errors.message}</p>
          )}
        </div>

        {/* Terms & Conditions */}

        {/* Submit Button */}
        <div>
          <button
            type="submit"
            className="bg-primary text-white py-4 px-14 rounded-lg shadow-md hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 text-[16px] leading-5"
          >
            {isSubmitting ? "Creating..." : "Enquire Now"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PropertyInquiryForm;
