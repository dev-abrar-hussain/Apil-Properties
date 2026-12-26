"use client";
import { getCountryCodes } from "@/server/country-code";
import { Fetch } from "@/utils/fetch";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import { toast } from "react-toastify";

const LeadForm = ({
  btn_text,
  btn_class,
}: {
  btn_class?: string;
  btn_text?: string;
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
  const [serverError, setServerError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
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
      source: "agent popup",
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
      setServerError((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // export default function BookLiveRequestForm({
  //     btn_text,
  //     btn_class,
  // }: {
  //     btn_class?: string;
  //     btn_text?: string;
  // }) {
  //     const {
  //         data: countryCodes,
  //         isLoading: isLoadingCountryCodes,
  //         error: errorCountryCodes,
  //     } = useQuery({
  //         queryKey: ["CountryCodes"],
  //         queryFn: getCountryCodes,
  //     });

  //     const [isOpen, setIsOpen] = useState(false);
  //     const [formData, setFormData] = useState<FormData>({
  //         // bookingProperty: property_name,
  //         dateTime: "",
  //         mode: "",
  //         bookedBy: "",
  //         email: "",
  //         contactNo: "",
  //         countryCode: "+971",
  //     });
  //     const [errors, setErrors] = useState<{ [key: string]: string }>({});
  //     const [isSubmitting, setIsSubmitting] = useState(false);
  //     const [serverError, setServerError] = useState<string | null>(null);

  //     const validateForm = () => {
  //         const newErrors: { [key: string]: string } = {};

  //         if (!formData.bookedBy.trim()) newErrors.bookedBy = "Name is required";
  //         if (!formData.email.includes("@") || !formData.email.includes("."))
  //             newErrors.email = "Invalid email address";
  //         if (!formData.contactNo.trim())
  //             newErrors.contactNo = "Phone number is required";
  //         if (formData.contactNo.length < 6)
  //             newErrors.contactNo = "Phone number is too short";
  //         if (!formData.dateTime) newErrors.dateTime = "Date and time are required";

  //         setErrors(newErrors);
  //         return Object.keys(newErrors).length === 0;
  //     };

  //     const handleChange = (
  //         e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  //     ) => {
  //         const { name, value } = e.target;
  //         setFormData((prev) => ({
  //             ...prev,
  //             [name]: value,
  //         }));
  //     };

  //     const togglePopup = () => {
  //         setIsOpen(!isOpen);
  //     };

  //     const handleSubmit = async (e: React.FormEvent) => {
  //         e.preventDefault();
  //         setServerError(null);

  //         if (!validateForm()) return;

  //         setIsSubmitting(true);

  //         // Prepare the payload for API
  //         const payload = {
  //             //   property_id: property_id,
  //             schedule_date: formData.dateTime.split("T")[0],
  //             schedule_time: formData.dateTime.split("T")[1],
  //             view_mode: "online",
  //             name: formData.bookedBy,
  //             email: formData.email,
  //             country_code: formData.countryCode,
  //             phone_no: formData.contactNo,
  //         };

  //         try {
  //             const response = (await Fetch("book-live-request", {
  //                 method: "POST",
  //                 headers: { "Content-Type": "application/json" },
  //                 body: JSON.stringify(payload),
  //             })) as { success: boolean; message: string };

  //             if (!response.success) {
  //                 throw new Error(response.message);
  //             }

  //             toast.success("Inquiry submitted successfully.");
  //             setFormData({
  //                 // bookingProperty: property_name,
  //                 dateTime: "",
  //                 mode: "",
  //                 bookedBy: "",
  //                 email: "",
  //                 contactNo: "",
  //                 countryCode: "+971",
  //             });
  //         } catch (error: unknown) {
  //             toast.error("Failed to submit inquiry. Please try again.");
  //             setServerError((error as Error).message);
  //         } finally {
  //             setIsOpen(false);
  //             setIsSubmitting(false);
  //         }
  //     };

  return (
    <>
      {btn_text ? (
        <>
          <button
            onClick={togglePopup}
            className={
              btn_class
                ? btn_class
                : "flex justify-center gap-2 items-center shadow-md text-base bg-primary text-white backdrop-blur-md isolation-auto before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary hover:text-gray-50 before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-2 overflow-hidden rounded-lg group"
            }
          >
            {btn_text}
            
          </button>
        </>
      ) : (
        <>
          <button
            onClick={togglePopup}
            className="flex justify-center gap-2 items-center shadow-md text-base bg-primary text-white backdrop-blur-md isolation-auto border-gray-50 before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary hover:text-gray-50 before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-2 overflow-hidden border-2 rounded-lg group"
          >
            { }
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
            Book live viewing
          </button>
        </>
      )}

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[600] flex justify-center md:items-center p-4 sm:p-6 md:p-8 overflow-auto">
          <div className="bg-white w-full md:w-[950px] rounded-2xl flex flex-col md:flex-row overflow-hidden">
            <div className="w-full md:w-[36%] h-48 md:h-auto md:block">
              <Image
                src={"/assets/images/leadform2.webp"}
                alt="Project Image"
                width={350}
                height={380}
                className="hidden md:block w-full h-full object-cover"
              />
            </div>
            <div className="w-full md:w-[64%] p-5 md:p-7">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl md:text-[32px] md:leading-10 text-black font-semibold">
                  Get a free consultation from sales team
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
                    Full Name
                  </label>
                  <input
                    type="text"
                    // id="bookingProperty"
                    name="name"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`mt-1 p-2 w-full border rounded-md ${errors.name ? "border-2 border-red-500" : ""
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
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`mt-1 p-2 w-full border rounded-md ${errors.email ? "border-2 border-red-500" : ""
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
                      Contact No
                    </label>
                    <div className="flex">
                      <select
                        name="countryCode"
                        value={formData.countryCode}
                        onChange={handleChange}
                        className="mt-1 block w-5/12 text-black border border-gray-300 rounded-s shadow-sm py-2 px-3 sm:text-sm"
                      >
                        {isLoadingCountryCodes ? (
                          <option disabled>Loading country codes...</option>
                        ) : errorCountryCodes ? (
                          <option disabled>
                            Failed to load country codes.
                          </option>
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
                        className={`mt-1 block w-7/12 border border-gray-300 rounded-e shadow-sm py-2 px-3 sm:text-sm ${errors.contactNo ? "border-2 border-red-500" : ""}`}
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
                    Your Message
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={handleChange}
                    name="message"
                    id=""
                    className={`mt-1 p-2 w-full border rounded-md ${errors.message ? "border-2 border-red-500" : ""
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
                  className="flex justify-center gap-2 items-center shadow-md text-base bg-primary text-white backdrop-blur-md isolation-auto before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary hover:text-gray-50 before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-2 overflow-hidden rounded-lg group"
                  disabled={isSubmitting}
                >
                  Submit Details
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default LeadForm;
