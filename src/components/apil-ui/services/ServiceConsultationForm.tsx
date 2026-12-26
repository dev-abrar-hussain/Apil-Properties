"use client";

import { getCountryCodes } from "@/server/country-code";
import { Fetch } from "@/utils/fetch";
import { useQuery } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { toast } from "react-toastify";

interface ServiceConsultationFormProps {
  source: string;
}

export default function ServiceConsultationForm({
  source,
}: ServiceConsultationFormProps) {
  const { data: countryCodes, isLoading } = useQuery({
    queryKey: ["CountryCodes"],
    queryFn: getCountryCodes,
  });
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    countryCode: "+971",
    phone: "",
    propertyType: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formData.fullName || !formData.email || !formData.phone) {
      toast.error("Please fill all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      await Fetch("project-inquiry", {
        method: "POST",
        body: JSON.stringify({
          source,
          name: formData.fullName,
          email: formData.email,
          country_code: formData.countryCode,
          phone_no: formData.phone,
          property_type: formData.propertyType,
        }),
      });

      toast.success("Inquiry submitted successfully.");
      setFormData({
        fullName: "",
        email: "",
        countryCode: "+971",
        phone: "",
        propertyType: "",
      });
    } catch (error) {
      console.error("Error submitting service inquiry:", error);
      toast.error("Failed to submit inquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full min-w-0 rounded-[16px] border border-white/70 bg-white p-4 shadow-[0px_18px_45px_#00000024] sm:p-5 md:p-6">
      <div className="mb-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
          Talk to an advisor
        </p>
        <h2 className="text-[24px] font-bold leading-8 text-secondary">
          Book a Free Consultation
        </h2>
        <p className="mt-1 text-sm leading-[22px] text-text/70">
          Get expert advice for your property
        </p>
      </div>

      <form className="space-y-3" onSubmit={handleSubmit}>
        <label className="block text-xs font-semibold text-secondary">
          Full Name
          <input
            value={formData.fullName}
            onChange={(event) =>
              setFormData((current) => ({
                ...current,
                fullName: event.target.value,
              }))
            }
            className="mt-1 h-11 w-full rounded-[10px] border border-[#DDE3EA] bg-[#FBFCFE] px-3 text-sm font-normal text-text outline-none transition placeholder:text-text/45 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
            placeholder="Your Name"
            type="text"
          />
        </label>

        <label className="block text-xs font-semibold text-secondary">
          Email Address
          <input
            value={formData.email}
            onChange={(event) =>
              setFormData((current) => ({
                ...current,
                email: event.target.value,
              }))
            }
            className="mt-1 h-11 w-full rounded-[10px] border border-[#DDE3EA] bg-[#FBFCFE] px-3 text-sm font-normal text-text outline-none transition placeholder:text-text/45 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
            placeholder="Enter your email"
            type="email"
          />
        </label>

        <label className="block text-xs font-semibold text-secondary">
          Phone Number
          <div className="mt-1 flex h-11 overflow-hidden rounded-[10px] border border-[#DDE3EA] bg-[#FBFCFE] transition focus-within:border-primary focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/15">
            <select
              value={formData.countryCode}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  countryCode: event.target.value,
                }))
              }
              className="w-[82px] shrink-0 border-r border-[#DDE3EA] bg-transparent px-2 text-sm font-normal text-text outline-none sm:w-[96px]"
            >
              {isLoading ? (
                <option value="+971">+971</option>
              ) : (
                countryCodes?.map((country) => (
                  <option key={country.id} value={country.phone_code}>
                    {country.phone_code}
                  </option>
                ))
              )}
            </select>
            <input
              value={formData.phone}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  phone: event.target.value,
                }))
              }
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm font-normal text-text outline-none placeholder:text-text/45"
              placeholder="Enter your number"
              type="tel"
            />
          </div>
        </label>

        <label className="block text-xs font-semibold text-secondary">
          Property Type
          <select
            value={formData.propertyType}
            onChange={(event) =>
              setFormData((current) => ({
                ...current,
                propertyType: event.target.value,
              }))
            }
            className="mt-1 h-11 w-full rounded-[10px] border border-[#DDE3EA] bg-[#FBFCFE] px-3 text-sm font-normal text-text outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
          >
            <option value="">Select property type</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
            <option value="Industrial">Industrial</option>
            <option value="Holiday Homes">Holiday Homes</option>
          </select>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 h-12 w-full rounded-[10px] bg-primary text-sm font-bold text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Submitting..." : "Request Free Consultation"}
        </button>

        <p className="text-center text-xs font-semibold text-text/65">
          Response within 30 minutes
        </p>
      </form>
    </div>
  );
}
