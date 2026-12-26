'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import ButtonCta from "@/en_components/inquiry/popups/ButtonCta";
import { toast } from "react-toastify";
import { Fetch } from "@/utils/fetch";

export default function NewsletterSubscribe() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>("");
  // const [showExitIntent, setShowExitIntent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [prefilledFromQuery, setPrefilledFromQuery] = useState(false);
  const [autoSubmitAttempted, setAutoSubmitAttempted] = useState(false);
  const router = useRouter();

  // Exit intent detection
  useEffect(() => {
    let exitIntentShown = false;

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !exitIntentShown && !submitSuccess) {
        // setShowExitIntent(true);
        exitIntentShown = true;
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [submitSuccess]);

  // Prefill email from query param if present
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const emailParam = params.get('email');
      if (emailParam) {
        const decoded = decodeURIComponent(emailParam);
        setEmail(decoded);
        setPrefilledFromQuery(true);
      }
    } catch {
      // ignore parsing errors
    }
  }, []);

  const validateEmail = (email: string): boolean => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const processSubmit = async () => {
    setError("");

    if (!email) {
      setError("Email is required.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    const source = prefilledFromQuery ? 'email-marketing' : 'newsletter';

    try {
      const response = (await Fetch("newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      })) as { success: boolean; message: string };

      if (!response.success) {
        throw new Error(response.message);
      }

      toast.success(response.message);
      setEmail("");
      setSubmitSuccess(true);
      router.push('/');
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes("409")) {
          toast.warning("You have already subscribed.");
        } else {
          toast.error(`Subscription failed. Error: ${error.message}`);
        }
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await processSubmit();
  };

  useEffect(() => {
    if (
      prefilledFromQuery &&
      email &&
      validateEmail(email) &&
      !isSubmitting &&
      !submitSuccess &&
      !autoSubmitAttempted
    ) {
      const t = setTimeout(() => {
        setAutoSubmitAttempted(true);
        processSubmit();
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [prefilledFromQuery, email, isSubmitting, submitSuccess, autoSubmitAttempted]);


  return (
    <div className="min-h-screen bg-white">
      {/* SECTION 1: HERO */}
      <section className="relative h-auto md:h-[500px] py-10 md:py-0 flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0 z-0">
          <Image src="/assets/images/subscribe-bg.webp" alt="Dubai Villas" layout="fill" objectFit="cover" quality={80} />
          {/* Dark overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        </div>

        {/* Logo */}
        {/* <div className="absolute top-6 left-6 md:top-10 md:left-10 z-20">
          <Image
            src="/assets/images/APIL-White.png"
            alt="APIL Properties"
            width={180}
            height={60}
            className="h-12 md:h-16 w-auto"
          />
        </div> */}

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight"
          >
            Discover Dubai&apos;s Most Exclusive Villas & Apartments
            <br />
            {/* <span className="text-[#c9a04b]">Before They Hit the Market</span> */}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-200 mb-10 max-w-2xl mx-auto font-light"
          >
            Join 10,000+ investors who get private access to Dubai&apos;s newest
            off-plan and luxury resale listings.
          </motion.p>

          {/* Email Form */}
          <motion.form
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            onSubmit={(e) => handleSubmit(e)}
            className="max-w-xl mx-auto mb-10"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="flex-1 px-6 py-4 rounded-lg bg-white/95 backdrop-blur text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#c9a04b] text-base"
              />
              {error && (
                  <p className="absolute text-red-500 text-sm mt-1 left-0 bg-black/80 px-2 py-1 rounded">
                    {error}
                  </p>
                )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-4 bg-gradient-to-r from-[#c9a04b] to-[#b8903d] text-white font-semibold rounded-lg hover:from-[#b8903d] hover:to-[#a67f35] transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 whitespace-nowrap"
              >
                {isSubmitting ? 'Submitting...' : 'Get Early Access'}
              </button>
            </div>
          </motion.form>

          {/* Trust Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-6 md:gap-8 text-white/90"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[#c9a04b]" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-sm font-medium">RERA Certified #28130</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-[#c9a04b]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-sm font-medium">4.9/5 Rating</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[#c9a04b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="text-sm font-medium">528+ Clients</span>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 border-2 border-white/50 rounded-full flex items-start justify-center p-2"
          >
            <div className="w-1 h-2 bg-white/70 rounded-full" />
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: VALUE PROPOSITION */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              What You&apos;ll Receive as a Subscriber
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Exclusive benefits designed for serious Dubai property investors
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-10">
            {/* Card 1 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl border border-gray-100 hover:border-[#c9a04b]/30 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-[#c9a04b] to-[#b8903d] rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
              </div>
              <h3 className="font-playfair text-2xl font-bold text-gray-900 mb-3">
                Early Access to Off-Plan Launches
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Be the first to know about new developments from Emaar, Damac, and Sobha.
                Get 24-48 hour priority access before public release.
              </p>
            </motion.div>

            {/* Card 2 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl border border-gray-100 hover:border-[#c9a04b]/30 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-[#c9a04b] to-[#b8903d] rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="font-playfair text-2xl font-bold text-gray-900 mb-3">
                Investment Insights & ROI Reports
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Monthly market analysis, rental yield comparisons, and capital appreciation
                forecasts for Dubai&apos;s prime locations.
              </p>
            </motion.div>

            {/* Card 3 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl border border-gray-100 hover:border-[#c9a04b]/30 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-[#c9a04b] to-[#b8903d] rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <h3 className="font-playfair text-2xl font-bold text-gray-900 mb-3">
                Personalized Property Recommendations
              </h3>
              <p className="text-gray-600 leading-relaxed">
                AI-powered matches based on your budget, investment goals, and preferred
                areas. Only properties that match your criteria.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3: LEAD MAGNET */}
      <section className="py-20 md:py-24 bg-gradient-to-br from-[#f8f6f1] to-[#fdfcfa]">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border border-[#c9a04b]/20"
          >
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* PDF Icon */}
              <div className="flex-shrink-0">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-[#c9a04b] to-[#b8903d] rounded-3xl flex items-center justify-center shadow-xl">
                  <svg className="w-12 h-12 md:w-16 md:h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 text-center md:text-left">
                <h3 className="font-playfair text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                  Free Dubai Luxury Investment Guide 2025
                </h3>
                <p className="text-lg text-gray-600 mb-4">
                  48-page comprehensive PDF with market trends, top areas, ROI analysis,
                  and expert buying strategies. Download instantly after subscribing.
                </p>
                <div className="flex items-center justify-center md:justify-start gap-2 mb-6">
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm font-semibold text-red-600">
                    Available only for new subscribers this week
                  </span>
                </div>

                <ButtonCta btn_text="Download Your Free Guide"
                  btn_class='px-8 py-4 bg-gradient-to-r from-[#c9a04b] to-[#b8903d] text-white font-semibold rounded-xl hover:from-[#b8903d] hover:to-[#a67f35] transition-all duration-300 shadow-lg hover:shadow-xl'
                  form_title={`Fill in your details to get the Dubai Luxury Investment Guide 2025`}
                  source={"subscribe page"} />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 4: SOCIAL PROOF */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Trusted by International Investors
            </h2>
            <p className="text-lg text-gray-600">
              Join thousands of satisfied clients who found their dream properties
            </p>
          </div>

          {/* Testimonials */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {/* Testimonial 1 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gray-50 p-8 rounded-2xl border border-gray-100"
            >
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-[#c9a04b]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed italic">
                &quot;We purchased three properties with APIL Properties; at first, we were unsure where to 
                invest; however, APIL Properties assisted us in understanding the market, securing the 
                best deal, and completing the purchasing process smoothly.&quot;
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#c9a04b] to-[#b8903d] rounded-full flex items-center justify-center text-white font-bold">
                  AB
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Ahmdz Baz</p>
                  <p className="text-sm text-gray-500">Customer</p>
                </div>
              </div>
            </motion.div>

            {/* Testimonial 2 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gray-50 p-8 rounded-2xl border border-gray-100"
            >
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-[#c9a04b]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed italic">
                &quot;Thank you so much Khalid for providing me invaluable assistance through out the property 
                buying process in Dubai. Relocating from Australia and finding the right house, I was 
                initially concerned but Khalid made the entire experience smooth.&quot;
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#c9a04b] to-[#b8903d] rounded-full flex items-center justify-center text-white font-bold">
                  AK
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Amanjot kaur</p>
                  <p className="text-sm text-gray-500">Customer</p>
                </div>
              </div>
            </motion.div>

            {/* Testimonial 3 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-gray-50 p-8 rounded-2xl border border-gray-100"
            >
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-[#c9a04b]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed italic">
                &quot;I was very careful in my research to hire my realtors while buying in Dubai and 
                after many hours spent we decided to go with APIL/AZUR Properties. They were very
                professional and well-prepared with detailed market pricing options and sound advice.&quot;
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#c9a04b] to-[#b8903d] rounded-full flex items-center justify-center text-white font-bold">
                  AH
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Asif Hussain</p>
                  <p className="text-sm text-gray-500">Customer</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Developer Logos */}
          <div className="border-t border-b border-gray-200 py-12">
            <p className="text-center text-sm font-semibold text-gray-500 mb-8 uppercase tracking-wider">
              Official Partners
            </p>
            <div className="flex flex-wrap items-center justify-center gap-12 md:gap-16 opacity-60 hover:opacity-100 transition-opacity">
              <Image src="/assets/images/logo1.webp" alt="Emaar" width={120} height={40} className="h-8 w-auto grayscale hover:grayscale-0 transition" />
              <Image src="/assets/images/logo2.webp" alt="Damac" width={120} height={40} className="h-8 w-auto grayscale hover:grayscale-0 transition" />
              <Image src="/assets/images/logo3.webp" alt="Sobha" width={120} height={40} className="h-8 w-auto grayscale hover:grayscale-0 transition" />
              <Image src="/assets/images/logo4.webp" alt="Ellington" width={120} height={40} className="h-8 w-auto grayscale hover:grayscale-0 transition" />
            </div>
          </div>

          {/* Stats */}
          <div className="mt-16 max-w-5xl mx-auto px-4">
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12 text-center">
    <div>
      <p className="font-playfair text-4xl md:text-5xl font-bold text-[#c9a04b] mb-2">
        $500M+
      </p>
      <p className="text-gray-600 font-medium">Properties Sold</p>
    </div>

    <div className="sm:border-l sm:border-r lg:border-x border-gray-200">
      <p className="font-playfair text-4xl md:text-5xl font-bold text-[#c9a04b] mb-2">
        10+ Years
      </p>
      <p className="text-gray-600 font-medium">Dubai Expertise</p>
    </div>

    <div>
      <p className="font-playfair text-4xl md:text-5xl font-bold text-[#c9a04b] mb-2">
        528+
      </p>
      <p className="text-gray-600 font-medium">Happy Clients</p>
    </div>
  </div>
</div>

        </div>
      </section>

      {/* SECTION 5: SECOND CTA */}


      {/* FOOTER */}
      {/* <footer className="bg-[#0a0d12] py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <Image
                src="/images/apil-logo-white.png"
                alt="APIL Properties"
                width={150}
                height={50}
                className="h-10 w-auto mb-3 mx-auto md:mx-0"
              />
              <p className="text-gray-400 text-sm">RERA Registration #12345</p>
              <p className="text-gray-400 text-sm">Licensed Real Estate Broker in Dubai, UAE</p>
            </div>
            
            <div className="text-center md:text-right">
              <p className="text-gray-400 text-sm mb-2">
                📧 info@apilproperties.com | 📞 +971 4 XXX XXXX
              </p>
              <p className="text-gray-400 text-sm">
                Office: Downtown Dubai, UAE
              </p>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500 text-sm">
            <p>© 2025 APIL Properties. All rights reserved. | <a href="/privacy-policy" className="hover:text-[#c9a04b] transition">Privacy Policy</a> | <a href="/terms" className="hover:text-[#c9a04b] transition">Terms of Service</a></p>
          </div>
        </div>
      </footer> */}

      {/* EXIT INTENT POPUP */}

    </div>
  );
}