"use client";
import React, { useState } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import { Fetch } from "@/utils/fetch";
import { useQuery } from "@tanstack/react-query";
import { getCountryCodes } from "@/server/country-code";

interface IBasicConsultationForm {
  imageUrl: string;
  source: string;
  community_area_id?: number;
}

const BasicConsultationForm: React.FC<IBasicConsultationForm> = ({
  imageUrl,
  source,
  community_area_id,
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
    source: source,
    fullName: "",
    email: "",
    contactNumber: "",
    countryCode: "+971",
  });

  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    contactNumber: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string>("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    let formValid = true;
    const newErrors = {
      fullName: "",
      email: "",
      contactNumber: "",
    };

    if (!formData.fullName) {
      formValid = false;
      newErrors.fullName = "Full name is required.";
    }

    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      formValid = false;
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.contactNumber) {
      formValid = false;
      newErrors.contactNumber = "Contact number is required.";
    }

    setErrors(newErrors);
    return formValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      setIsSubmitting(true);
      const payload = {
        source: source,
        community_area_id: community_area_id,
        name: formData.fullName,
        email: formData.email,
        country_code: formData.countryCode,
        phone_no: formData.contactNumber,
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
          source: source,
          fullName: "",
          email: "",
          countryCode: "+971",
          contactNumber: "",
        });
      } catch (error: unknown) {
        toast.error("Failed to submit inquiry. Please try again.");
        setServerError((error as Error).message);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="relative">
      {/* Background Image */}
      <Image
        src={imageUrl || "/assets/images/Form BG.png"}
        alt="Leave information"
        width={1500}
        height={1000}
        className="hidden lg:block"
      />

      {/* Form Section */}
      <div className="lg:absolute lg:w-[65%] xl:w-[60%] top-0 left-0 p-6 xl:p-12 lg:mt-10 text-white bg-slate-500 rounded-xl md:rounded-none lg:bg-transparent">
        <h2 className="pb-5 text-white font-bold leading-tight text-xl md:text-2xl lg:text-3xl xl:text-4xl text-center md:text-left">
          Leave your information so that our expert can consult you in the best
          way possible.
        </h2>
        <p className="w-full font-normal text-white">
          Share your details for personalized expert guidance — let us assist
          you in the most effective way!
        </p>

        {/* Grid Layout */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6"
        >
          <div className="flex flex-col">
            <label htmlFor="fullName" className="uppercase text-sm">
              full name
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Your Name"
              className="p-2 py-[14px] rounded-md text-black"
            />
            {errors.fullName && (
              <p className="text-red-500 text-sm">{errors.fullName}</p>
            )}
          </div>
          <div className="flex flex-col">
            <label htmlFor="email" className="uppercase text-sm">
              email address
            </label>
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              className="p-2 py-[14px] rounded-md text-black"
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email}</p>
            )}
          </div>
          <div className="flex flex-col">
            <label htmlFor="contact_number" className="uppercase text-sm">
              contact no.
            </label>
            <div className="flex flex-row">
              <select
                name="countryCode"
                value={formData.countryCode}
                onChange={handleChange}
                className=" w-5/12 p-2 py-[14px] rounded-s-md text-black"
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
              </select>
              <input
                type="text"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="Contact number"
                className=" w-7/12 p-2 py-[14px] rounded-e-md text-black"
              />
            </div>
            {errors.contactNumber && (
              <p className="text-red-500 text-sm">{errors.contactNumber}</p>
            )}
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full p-2 bg-primary rounded-lg px-0 md:px-12 py-[14px]"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Information"}
            </button>
          </div>
        </form>

        {serverError && (
          <p className="text-red-500 text-sm mt-4">{serverError}</p>
        )}
      </div>
    </div>
  );
};

export default BasicConsultationForm;
