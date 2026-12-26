"use client";
import { getCountryCodes } from "@/server/country-code";
import { Fetch } from "@/utils/fetch";
import { useQuery } from "@tanstack/react-query";
// import { useRouter } from "next/navigation";
// import Image from "next/image";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Phone, Mail, User, Home, Star, Shield, Clock } from "lucide-react";

interface LeadFormProps {
  btn_text?: string;
  btn_class?: string;
  form_title?: string;
  source: string;
  autoOpen?: boolean;
  onClose?: () => void;
}

const SalepageCta = ({
  btn_text,
  btn_class,
  form_title = "Get a free consultation from sales team",
  source,
  autoOpen = false,
  onClose,
}: LeadFormProps) => {
  // const router = useRouter();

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
    propertyType: "Villa",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const propertyTypes = [
    "All Types",
    "Villa",
    "Apartment",
    "Townhouse",
    "Penthouse",
    "Studio Apartment",
    "Duplex",
    "Plot",
  ];

  // Auto-open functionality for CTA
  useEffect(() => {
    if (autoOpen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        document.body.style.overflow = "hidden";
      }, 500);

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "unset";
      };
    }
  }, [autoOpen]);

  // Cleanup body scroll on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) newErrors.name = "الاسم مطلوب";
    if (!formData.email.includes("@") || !formData.email.includes("."))
      newErrors.email = "يرجى إدخال بريد إلكتروني صحيح";
    if (!formData.phoneNumber.trim())
      newErrors.phoneNumber = "رقم التواصل مطلوب";
    if (formData.phoneNumber.length < 6)
      newErrors.phoneNumber = "رقم التواصل قصير جداً";
    if (!formData.propertyType.trim())
      newErrors.propertyType = "Property type is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const closePopup = () => {
    setIsOpen(false);
    document.body.style.overflow = "unset";

    // Reset form when closing
    setFormData({
      name: "",
      email: "",
      countryCode: "+971",
      phoneNumber: "",
      propertyType: "Villa",
    });
    setErrors({});
    setServerError(null);

    // Call onClose callback if provided (for CTA cleanup)
    if (onClose) {
      onClose();
    }

    // Clean up URL parameter when popup closes (if auto-opened)
    if (autoOpen) {
      const url = new URL(window.location.href);
      url.searchParams.delete("cta");
      window.history.replaceState({}, "", url.toString());
    }
  };

  const openPopup = () => {
    setIsOpen(true);
    document.body.style.overflow = "hidden";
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

    // Prepare payload with dynamic source
    const payload = {
      source: source,
      name: formData.name,
      email: formData.email,
      country_code: formData.countryCode,
      phone_no: formData.phoneNumber,
      message: "I am interested in " + formData.propertyType,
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

      // Close popup after successful submission with slight delay
      setTimeout(() => {
        closePopup();
      }, 1500);
    } catch (error: unknown) {
      toast.error("فشل إرسال الاستفسار. يرجى المحاولة مرة أخرى.");
      setServerError((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {!autoOpen && (
        <button
          onClick={openPopup}
          className={
            btn_class ||
            `px-6 py-3 bg-primary text-white font-medium rounded-lg 
        hover:bg-secondary transition-all duration-300 shadow-md hover:shadow-lg
        flex items-center gap-2`
          }
        >
          <Phone className="w-4 h-4" />
          {btn_text || "احصل على استشارة مجانية"}
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl mx-auto transform transition-all duration-300 overflow-hidden"
            style={{
              animation: "slideIn 0.4s ease-out",
            }}
          >
            {/* Close Button */}
            {/* <button
              onClick={closePopup}
              className="absolute top-6 right-6 z-10 p-2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button> */}

            <div className="flex flex-col lg:flex-row min-h-[500px]">
              {/* Left Side */}
              <div className="lg:w-1/2 bg-gradient-to-br from-primary to-secondary p-8 lg:p-12 text-white relative overflow-hidden">
                {/* Background Decorative Elements */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-10 left-10 w-24 h-24 border-2 border-white rounded-full"></div>
                  <div className="absolute bottom-20 right-10 w-16 h-16 border-2 border-white rounded-full"></div>
                  <div className="absolute top-1/2 left-1/4 w-8 h-8 bg-white rounded-full"></div>
                  <div className="absolute top-1/4 right-1/4 w-6 h-6 bg-white rounded-full"></div>
                </div>

                {/* Main Content */}
                <div className="relative z-10 h-full flex flex-col justify-center">
                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 bg-white bg-opacity-20 rounded-full px-4 py-2 text-sm font-medium mb-6 w-fit">
                    <Star className="w-4 h-4 fill-current" />
                    #1 مستشارو العقارات
                  </div>

                  {/* Title */}
                  <h2 className="text-3xl lg:text-4xl font-bold leading-tight mb-4">
                    {form_title
                      ? "احصل على استشارة مجانية من فريق المبيعات"
                      : form_title}
                  </h2>

                  {/* Description */}
                  <p className=" hidden sm:block text-white text-opacity-90 text-lg leading-relaxed mb-8">
                    سيقوم فريقنا الخبير بمساعدتك في العثور على العقار المثالي في
                    دبي. احصل على توصيات شخصية وعروض حصرية.
                  </p>

                  {/* Features List */}
                  <div className=" hidden sm:block space-y-4">
                    {[
                      {
                        icon: <Clock className="w-5 h-5" />,
                        text: "دعم الخبراء على مدار الساعة",
                      },
                      {
                        icon: <Shield className="w-5 h-5" />,
                        text: "عملية آمنة 100%",
                      },
                      // { icon: <Star className="w-5 h-5" />, text: "عقارات فاخرة فقط" }
                    ].map((feature, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
                          {feature.icon}
                        </div>
                        <span className="text-white text-opacity-95 font-medium">
                          {feature.text}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Trust Indicators */}
                  <div className=" hidden sm:block mt-8 pt-6 border-t border-white border-opacity-20">
                    <div className="flex items-center gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-bold text-lg">500+</div>
                        <div className="text-white text-opacity-80">
                          عملاء سعداء
                        </div>
                      </div>
                      <div className="w-px h-8 bg-white bg-opacity-30"></div>
                      <div className="text-center">
                        <div className="font-bold text-lg">5 ★</div>
                        <div className="text-white text-opacity-80">تقييم</div>
                      </div>
                      <div className="w-px h-8 bg-white bg-opacity-30"></div>
                      <div className="text-center">
                        <div className="font-bold text-lg">5000+</div>
                        <div className="text-white text-opacity-80">عقارات</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Form */}
              <div className="lg:w-1/2 p-8 lg:p-12 bg-gray-50">
                <div className="max-w-md mx-auto">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      لنبدأ الآن
                    </h3>
                    <p className="text-gray-600">
                      يرجى تعبئة النموذج وسنتواصل معك خلال 15 دقيقة
                    </p>
                  </div>

                  {/* FORM START */}
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Name & Email Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <User className="w-4 h-4 inline mr-2 text-gray-500" />
                          الاسم
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary transition-all ${
                            errors.name ? "border-red-500" : "border-gray-300"
                          }`}
                          placeholder="اسمك"
                          disabled={isSubmitting}
                        />
                        {errors.name && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Mail className="w-4 h-4 inline mr-2 text-gray-500" />
                          البريد الإلكتروني
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary transition-all ${
                            errors.email ? "border-red-500" : "border-gray-300"
                          }`}
                          placeholder="your@email.com"
                          disabled={isSubmitting}
                        />
                        {errors.email && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Phone Field */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Phone className="w-4 h-4 inline mr-2 text-gray-500" />
                        رقم الهاتف
                      </label>
                      <div className="flex gap-2">
                        <select
                          name="countryCode"
                          value={formData.countryCode}
                          onChange={handleChange}
                          className="w-1/3 md:w-2/3 px-3 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                          disabled={isSubmitting}
                        >
                          {isLoadingCountryCodes ? (
                            <option disabled>جاري التحميل...</option>
                          ) : errorCountryCodes ? (
                            <option disabled>فشل التحميل</option>
                          ) : (
                            countryCodes?.map((country) => (
                              <option
                                key={country.id}
                                value={country.phone_code}
                              >
                                {country.phone_code} - {country.name}
                              </option>
                            ))
                          )}
                        </select>
                        <input
                          type="tel"
                          name="phoneNumber"
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          className={`flex-1 px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary transition-all ${
                            errors.phoneNumber
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                          placeholder="55 123 4567"
                          disabled={isSubmitting}
                        />
                      </div>
                      {errors.phoneNumber && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.phoneNumber}
                        </p>
                      )}
                    </div>

                    {/* Property Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Home className="w-4 h-4 inline mr-2 text-gray-500" />
                        نوع العقار
                      </label>
                      <select
                        name="propertyType"
                        value={formData.propertyType}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary ${
                          errors.propertyType
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                        disabled={isSubmitting}
                      >
                        {propertyTypes.map((type) => (
                          <option key={type} value={type}>
                            {type === "All Types"
                              ? "جميع الأنواع"
                              : type === "Villa"
                                ? "فيلا"
                                : type === "Apartment"
                                  ? "شقة"
                                  : type === "Townhouse"
                                    ? "تاون هاوس"
                                    : type === "Penthouse"
                                      ? "بنتهاوس"
                                      : type === "Studio Apartment"
                                        ? "شقة استوديو"
                                        : type === "Duplex"
                                          ? "دوبلكس"
                                          : type === "Plot"
                                            ? "قطعة أرض"
                                            : type}
                          </option>
                        ))}
                      </select>
                      {errors.propertyType && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.propertyType}
                        </p>
                      )}
                    </div>

                    {/* Server Error */}
                    {serverError && (
                      <p className="text-red-500 text-xs mb-4">{serverError}</p>
                    )}

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-primary hover:bg-secondary text-white font-semibold py-4 rounded-xl transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          جاري الإرسال...
                        </div>
                      ) : (
                        "احصل على استشارة مجانية الآن"
                      )}
                    </button>
                  </form>
                  {/* FORM END */}
                </div>
              </div>
            </div>
          </div>

          <style jsx>{`
            @keyframes slideIn {
              from {
                opacity: 0;
                transform: translateY(-30px) scale(0.95);
              }
              to {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
          `}</style>
        </div>
      )}
    </>
  );
};

export default SalepageCta;
