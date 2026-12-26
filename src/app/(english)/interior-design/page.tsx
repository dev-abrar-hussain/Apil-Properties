"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Award,
  ShieldCheck,
  MapPin,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Home,
  Check,
  Clock,
  Sliders,
  Info,
  Calendar,
  Wrench,
  Coffee,
  Bath,
  Bed
} from "lucide-react";

// FAQ Data
const FAQS = [
  {
    q: "Do you handle approvals with DLD, Dubai Municipality, and developer entities?",
    a: "Yes. APIL Studio handles all structural, layout, and MEP approvals with Dubai Municipality, Civil Defense, DLD (Dubai Land Department), and private developers (Emaar, Nakheel, DAMAC, etc.) prior to starting any physical work."
  },
  {
    q: "How long does a typical villa or apartment renovation take?",
    a: "Standard apartment transformations (fit-out & styling) take between 3 to 5 weeks. Major villa renovations requiring structural extensions or complex layout overrides take 6 to 10 weeks."
  },
  {
    q: "Can I customize the items and materials selected in the Quality Grades?",
    a: "Absolutely. The grades serve as structured reference points for material quality and budgets. During your consultation, you can swap, mix, or match items (e.g., Grade A marble for the kitchen, and Grade B flooring for bedrooms)."
  },
  {
    q: "What warranty do you offer on labor and materials?",
    a: "We offer a 1-year comprehensive warranty on Grade C finishes, a 2-year warranty on Grade B finishes, and a 5-year premier structural and material warranty on Grade A elite fit-outs."
  }
];

// Styles Detail Data
const STYLES_DETAILS = [
  {
    id: "modern",
    name: "Modern Aesthetic",
    tagline: "Bold geometries, glass, and statement architectural accents.",
    desc: "Focuses on maximizing natural lighting, concealed ceiling profiles, large slate tiles, and integrated media walls. Features a high-contrast palette of charcoal, warm oaks, and metal accents.",
    features: ["Concealed linear lighting", "Floating cabinetry", "Geometric metal details", "Neutral matte bases"]
  },
  {
    id: "minimalist",
    name: "Minimalist Elegance",
    tagline: "Clutter-free spaces, silent luxury, and functional simplicity.",
    desc: "Employs flush doors, handleless cabinets, microcement or continuous flooring, and soft linen draperies. The focus is on pure space, texture, and seamless panels.",
    features: ["Handleless joinery", "Microcement textures", "Seamless wall transitions", "Hidden storage cavities"]
  },
  {
    id: "luxury",
    name: "Elite Luxury / Art Deco",
    tagline: "Rare stones, custom gold brass profiles, and velvet upholstery.",
    desc: "Integrates imported bookmatched marbles, bespoke high-gloss lacquer wood cabinets, acoustic wood panels, and custom chandeliers. Represents the highest caliber of craftsmanship.",
    features: ["Bookmatched marble slabs", "Custom brass profiles", "Acoustic fabric cladding", "Bespoke walk-in wardrobes"]
  },
  {
    id: "scandinavian",
    name: "Scandinavian Hygge",
    tagline: "Light birch woods, warm textiles, and organic textures.",
    desc: "Brings cozy elements, light birch or ash woods, woven textures, plant integrations, and pastel palettes. Designed to feel bright, airy, and grounded.",
    features: ["Light oak/birch wood finish", "Textured wool carpets", "Earthy pastel palettes", "Airy plant spaces"]
  },
  {
    id: "classic",
    name: "Traditional Classic",
    tagline: "Wall wainscoting, crown moldings, and rich warm walnut.",
    desc: "Blends symmetrical layouts, crown moldings, wall wainscoting panels, rich walnut or mahogany tables, and classic tufted chesterfield seating. Timeless, sturdy, and elegant.",
    features: ["Classic wall wainscoting", "Crown ceiling profiles", "Tufted leather detailing", "Rich walnut wood textures"]
  }
];

// Grade Comparison Details
const GRADES_COMPARISON = [
  {
    grade: "Grade C - Standard",
    priceRange: "AED 300 - 500 / sqft",
    tagline: "Economy & High Durability",
    flooring: "Standard porcelain or commercial ceramic tiling.",
    woodwork: "Eco-friendly melamine laminates & standard MDF frames.",
    fittings: "Locally sourced high-quality standard mixer faucets.",
    smartHome: "Not included (Standard manual electrical configurations).",
    warranty: "1-Year comprehensive warranty on all installations.",
    cta: "Ideal for investment rentals & quick refreshes."
  },
  {
    grade: "Grade B - Premium",
    priceRange: "AED 600 - 900 / sqft",
    tagline: "Mid-Range Luxury & Custom Fitout",
    flooring: "Large format porcelain tiles or engineered wood planks.",
    woodwork: "Custom wood veneered cabinets & soft-closing hinges.",
    fittings: "Branded sanitary fixtures (e.g., Kohler, Grohe).",
    smartHome: "Optional integration for smart lighting & AC controls.",
    warranty: "2-Year premium warranty on structural and finish elements.",
    cta: "Perfect for family residences seeking elevated durability."
  },
  {
    grade: "Grade A - Elite",
    priceRange: "AED 1,000+ / sqft",
    tagline: "Bespoke Design & Rare Materials",
    flooring: "Imported Italian marble or solid oak parquet flooring.",
    woodwork: "Italian custom joinery, high-gloss lacquers, oak veneers.",
    fittings: "High-end luxury German fixtures (Hansgrohe, Axor).",
    smartHome: "Full automation (Voice, lighting, blinds, HVAC controls).",
    warranty: "5-Year premier structural & material warranty support.",
    cta: "Designed for luxury apartments, penthouses, and bespoke villas."
  }
];

// Room Specific Services
const ROOM_SERVICES = [
  {
    title: "Kitchen Remodeling",
    desc: "Bespoke cabinetry with soft-close Blum hardware, quartz waterfalls, concealed storage, and high-performance ventilation hoods.",
    icon: Coffee
  },
  {
    title: "Bathroom Sanctuary",
    desc: "Freestanding tubs, rain showers with linear drain channels, smart mirrors, floating vanities, and premium wall-tile layouts.",
    icon: Bath
  },
  {
    title: "Living Area Makeovers",
    desc: "Bespoke TV panel systems, wood-slat acoustic cladding, flush ceiling profiles, and custom corner sofa alignments.",
    icon: Home
  },
  {
    title: "Master Suite Design",
    desc: "Walk-in wardrobes, upholstered floor-to-ceiling headboard walls, ambient cove lighting, and luxury parquet setups.",
    icon: Bed
  },
  {
    title: "Outdoor & Balcony Styling",
    desc: "Composite wood decking, vertical green walls, custom pergola frameworks, and weather-proof seating arrangements.",
    icon: Sparkles
  }
];

// Factory Sourcing Specifications
const SOURCING_SPECIFICATIONS = [
  {
    title: "Italian Marbles",
    desc: "Direct procurement of premium Carrara, Calacatta, and Nero Marquina marble slabs directly from Italian quarries.",
    origin: "Italy"
  },
  {
    title: "German Hardware",
    desc: "Standard soft-closing hinges, pull-out drawers, and lift systems sourced from Blum & Hafele manufacturers.",
    origin: "Germany"
  },
  {
    title: "Sustainable Woods",
    desc: "FSC certified solid oak veneers, walnuts, and treated teak woods ideal for structural cabinetry and flooring.",
    origin: "Global FSC Certified"
  },
  {
    title: "High-Performance Fabrics",
    desc: "Stain-resistant linens, velvets, and double-woven threads selected for custom sofa padding and bedroom headboards.",
    origin: "Belgium"
  }
];

// Case Studies Portfolios
const CASE_STUDIES = [
  {
    location: "Dubai Marina Penthouse",
    type: "Apartment Renovation",
    style: "Luxury Modern",
    duration: "4.5 Weeks",
    summary: "Reconfigured a 2,500 sqft layout to incorporate open-concept kitchen waterfalls, walk-in master closets, and bookmatched marble slabs."
  },
  {
    location: "Palm Jumeirah Signature Villa",
    type: "Villa Expansion & Fit-out",
    style: "Scandinavian Minimalist",
    duration: "8 Weeks",
    summary: "Extended the living wing, replaced all flooring with solid oak parquets, and integrated full smart-home lighting and blind control automation."
  },
  {
    location: "Business Bay Executive Workspace",
    type: "Office Fit-out",
    style: "Minimalist / Industrial",
    duration: "3 Weeks",
    summary: "Created open layouts with microcement flooring, acoustic wood panels, modular conference partitions, and concealed wire routes."
  }
];

export default function InteriorDesignLandingPage() {
  const [activeStyle, setActiveStyle] = useState("modern");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-slate-900 font-inter antialiased">
      {/* HERO SECTION */}
      <section className="relative min-h-[95vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://d2vz8s9a2x55ru.cloudfront.net/hero-image/2026/05/greenz_1777878710.webp"
            alt="APIL Luxury Renovation Banner"
            fill
            priority
            unoptimized
            className="object-cover brightness-[0.65] transform scale-100 transition-all duration-[3000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/60 to-transparent" />
        </div>

        <div className="custom-container relative z-10 w-full grid lg:grid-cols-12 gap-12 items-center py-20">
          <div className="lg:col-span-7 space-y-6 text-white text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C2A349]/25 backdrop-blur-md border border-[#C2A349]/30 text-amber-100 text-xs sm:text-sm font-semibold tracking-wider uppercase"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              Dubai's Premier Fit-Out Studio
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-figtree leading-tight text-balance"
            >
              Design Beautiful Spaces with APIL Studio
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed max-w-2xl text-balance"
            >
              Bespoke interior design configurations and turnkey renovation solutions in Dubai. Plan your spaces, review material grades, and unlock design clarity with our step-by-step configurator.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="flex flex-col sm:flex-row gap-4 pt-4"
            >
              <Link
                href="/interior-design/configurator"
                className="group px-8 py-4 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition duration-300 shadow-lg shadow-[#C2A349]/25 flex items-center justify-center gap-2 text-center"
              >
                Start Your Project
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/interior-design/configurator"
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition duration-300 border border-white/20 backdrop-blur-sm text-center"
              >
                Book Free Consultation
              </Link>
            </motion.div>
          </div>

          {/* Side Info Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="lg:col-span-5 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-white space-y-6 shadow-2xl"
          >
            <h3 className="text-xl font-bold font-figtree border-b border-white/10 pb-4 tracking-wide text-amber-200 uppercase text-xs">Why Choose APIL</h3>
            
            <div className="space-y-6">
              {[
                {
                  title: "Approved & Permitted",
                  desc: "We coordinate DM, DLD, Civil Defense, and developer NOC approvals.",
                  icon: ShieldCheck
                },
                {
                  title: "Material Transparency",
                  desc: "Define quality criteria through standard, premium, and elite grade options.",
                  icon: Award
                },
                {
                  title: "Direct Coordination",
                  desc: "One single point of contact for layout, carpentry, fit-out, and handoff.",
                  icon: Sliders
                }
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4 items-start">
                  <div className="p-2.5 rounded-xl bg-[#C2A349]/25 border border-[#C2A349]/20 text-amber-200">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-sm">{item.title}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 grid grid-cols-2 gap-4 text-center border-t border-white/10 text-slate-200">
              <div>
                <span className="block text-2xl font-bold text-[#C2A349]/80 font-mono">5,000+</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Completed Renos</span>
              </div>
              <div>
                <span className="block text-2xl font-bold text-[#C2A349]/80 font-mono">1,200+</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Specialists</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CORE SERVICES */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">Bespoke Competence</span>
            <h2 className="text-3xl md:text-4xl font-bold font-figtree">Turnkey Renovation Solutions</h2>
            <p className="text-slate-600 text-sm md:text-base leading-relaxed">From initial layout concepts to structural approvals and physical handover, APIL Studio delivers design elegance with strict compliance.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                title: "Layout Configuration",
                desc: "Interactive spatial layout planning mapping your rooms, storage, and styling details.",
                icon: Sliders
              },
              {
                step: "02",
                title: "Material Grades",
                desc: "Transparent material selection covering economy durability, premium brand finishes, or bespoke luxury finishes.",
                icon: Award
              },
              {
                step: "03",
                title: "On-Site Validation",
                desc: "Our structural engineering teams carry out free on-site measurements and laser dimension checks.",
                icon: MapPin
              },
              {
                step: "04",
                title: "Turnkey Handoff",
                desc: "Fully managed procurement, supervised construction execution, clean-up, and final keys delivery.",
                icon: ShieldCheck
              }
            ].map((item, idx) => (
              <div key={idx} className="relative bg-[#FAF9F6] border border-slate-100 rounded-2xl p-8 hover:shadow-xl hover:bg-white hover:border-[#C2A349]/20 transition-all duration-300 group">
                <span className="absolute top-6 right-8 text-5xl font-black text-slate-200/50 group-hover:text-indigo-100 transition-colors font-mono">{item.step}</span>
                <div className="p-3.5 rounded-xl bg-[#C2A349]/5 text-[#C2A349] inline-block mb-6">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold mb-3 font-figtree">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION: ROOM-BY-ROOM RENOVATION SERVICES */}
      <section className="py-24 bg-[#FAF9F6] border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">Architectural Specialties</span>
            <h2 className="text-3xl font-bold font-figtree">Room-by-Room Renovation Services</h2>
            <p className="text-slate-600 text-sm">We provide tailored remodeling plans designed specifically for each zone of your flats or villas.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {ROOM_SERVICES.map((serv, index) => {
              const IconComp = serv.icon;
              return (
                <div key={index} className="bg-white border border-slate-200/80 rounded-2xl p-8 space-y-4 shadow-sm hover:shadow-md transition">
                  <div className="p-3 bg-[#C2A349]/5 rounded-xl inline-block text-[#C2A349]">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold font-figtree text-slate-800">{serv.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{serv.desc}</p>
                </div>
              );
            })}
            
            {/* CTA filler card */}
            <div className="bg-gradient-to-tr from-slate-900 to-slate-950 text-white rounded-2xl p-8 flex flex-col justify-between shadow-sm">
              <div className="space-y-2">
                <span className="text-xs font-bold tracking-widest text-amber-200 uppercase block">Custom Blueprint</span>
                <h3 className="text-lg font-bold font-figtree">Have a specific room idea?</h3>
                <p className="text-xs text-slate-300 leading-relaxed">Add custom spaces directly in our Project Configurator wizard flow.</p>
              </div>
              <Link
                href="/interior-design/configurator"
                className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-white hover:text-amber-100 transition"
              >
                Go to Configurator
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STYLES SHOWCASE */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">Design Aesthetics</span>
            <h2 className="text-3xl font-bold font-figtree">Select Your Style Direction</h2>
            <p className="text-slate-600 text-sm">Review core design style profiles we offer for Dubai flats and villas.</p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            {/* Style list selector */}
            <div className="lg:col-span-4 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 bg-slate-200/40 p-2 rounded-2xl max-h-fit">
              {STYLES_DETAILS.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setActiveStyle(style.id)}
                  className={`px-5 py-4 rounded-xl text-left font-bold text-sm transition shrink-0 lg:shrink flex items-center justify-between gap-3 ${
                    activeStyle === style.id
                      ? "bg-white text-[#C2A349] shadow-sm"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
                  }`}
                >
                  <span>{style.name}</span>
                  <ArrowRight className={`w-4 h-4 transition-transform hidden lg:block ${activeStyle === style.id ? "translate-x-0" : "-translate-x-1 opacity-0"}`} />
                </button>
              ))}
            </div>

            {/* Style details showcase card */}
            <div className="lg:col-span-8 bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm flex flex-col justify-between min-h-[350px]">
              <AnimatePresence mode="wait">
                {STYLES_DETAILS.map((style) => {
                  if (style.id !== activeStyle) return null;
                  return (
                    <motion.div
                      key={style.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6 flex-1 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <span className="text-[#C2A349] font-semibold text-sm uppercase tracking-wide">Aesthetic Theme</span>
                        <h3 className="text-2xl font-bold font-figtree text-slate-800">{style.name}</h3>
                        <p className="text-sm italic font-medium text-slate-500">{style.tagline}</p>
                        <p className="text-sm text-slate-600 leading-relaxed text-balance">{style.desc}</p>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Core Signature Specs</h4>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          {style.features.map((f, i) => (
                            <div key={i} className="flex gap-2 items-center text-slate-700">
                              <Check className="w-4 h-4 text-emerald-500 shrink-0 stroke-[3]" />
                              <span>{f}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* NEW SECTION: MATERIAL SOURCING & STANDARDS */}
      <section className="py-24 bg-slate-50 border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">Global Procurement</span>
            <h2 className="text-3xl font-bold font-figtree">Direct-from-Factory Sourcing</h2>
            <p className="text-slate-600 text-sm">We coordinate directly with global suppliers and manufacturers to eliminate vendor markups on premium materials.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {SOURCING_SPECIFICATIONS.map((spec, index) => (
              <div key={index} className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-3 shadow-sm hover:-translate-y-1 transition duration-300">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-[#C2A349] bg-[#C2A349]/5 px-2.5 py-1 rounded-md tracking-wider">
                    {spec.origin}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-800 font-figtree">{spec.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">{spec.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GRADES COMPARISON */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">Budget & Specs transparency</span>
            <h2 className="text-3xl font-bold font-figtree">Material Quality Grades</h2>
            <p className="text-slate-600 text-sm">We categorize structural works and material fittings into three clear grades to ensure transparent pricing estimates.</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-stretch">
            {GRADES_COMPARISON.map((g, idx) => (
              <div key={idx} className="border border-slate-200/80 rounded-3xl p-8 hover:shadow-xl transition-all flex flex-col justify-between bg-slate-50/30 hover:bg-white hover:border-[#C2A349]/20">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#C2A349] tracking-widest uppercase block">{g.tagline}</span>
                    <h3 className="text-xl font-bold font-figtree text-slate-800">{g.grade}</h3>
                    <div className="text-lg font-mono font-extrabold bg-[#C2A349]/5 border border-[#C2A349]/20/50 text-[#b0923e] px-4 py-2 rounded-xl inline-block mt-2">
                      {g.priceRange}
                    </div>
                  </div>

                  <div className="space-y-4 text-xs text-slate-600 border-t border-slate-100 pt-4">
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">Flooring & Tiling</span>
                      <p>{g.flooring}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">Carpentry & Joinery</span>
                      <p>{g.woodwork}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">Sanitary & Brassware</span>
                      <p>{g.fittings}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">Smart Automation</span>
                      <p>{g.smartHome}</p>
                    </div>
                    <div className="flex items-center gap-2 text-[#C2A349] font-semibold bg-[#C2A349]/25 px-3 py-2 rounded-lg">
                      <Clock className="w-4 h-4" />
                      <span>{g.warranty}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100 mt-8">
                  <p className="text-xs text-slate-400 italic mb-4 leading-relaxed">{g.cta}</p>
                  <Link
                    href="/interior-design/configurator"
                    className="w-full text-center block px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
                  >
                    Select Grade
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION: DAY 1 CONSULTATION GUARANTEES */}
      <section className="py-24 bg-slate-950 text-white relative overflow-hidden border-b border-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.15),transparent_40%)]" />
        <div className="custom-container grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="text-xs font-bold text-[#C2A349]/80 uppercase tracking-widest block">No Commitment Planning</span>
            <h2 className="text-3xl md:text-4xl font-bold font-figtree">Day 1 Consultation Deliverables</h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              When you submit your requirements and schedule a phone validation call, our designers construct initial project outlines completely free of charge.
            </p>
            
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              {[
                { title: "Personalized Mood Board", desc: "Design reference board based on your chosen style theme." },
                { title: "Initial 2D Layout Plan", desc: "Basic spacing blueprint illustrating furniture configurations." },
                { title: "Standard Cost Projection", desc: "Material grades breakdown matching your size requirements." },
                { title: "Compliance Feasibility Check", desc: "Developer permitting reviews checking structural guidelines." }
              ].map((item, idx) => (
                <div key={idx} className="border border-white/10 rounded-xl p-4 bg-white/5 space-y-1">
                  <h4 className="font-bold text-white flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 stroke-[3]" />
                    {item.title}
                  </h4>
                  <p className="text-slate-400 text-[10px] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white text-slate-900 rounded-3xl p-8 space-y-6 shadow-2xl text-center">
            <div className="p-3 bg-[#C2A349]/5 text-[#C2A349] rounded-2xl inline-block">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-figtree">Ready to unlock your free outline?</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Use our Project Configurator tool to state your layout needs and download a custom spec report instantly.
            </p>
            <Link
              href="/interior-design/configurator"
              className="block w-full py-4 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition duration-300 shadow-md"
            >
              Get Free Design Blueprints
            </Link>
          </div>
        </div>
      </section>

      {/* PROCESS TIMELINE */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">Work Execution Pipeline</span>
            <h2 className="text-3xl font-bold font-figtree">The Renovation Timeline</h2>
            <p className="text-slate-600 text-sm">How we convert your configurator choices into a finished, handed-over space in Dubai.</p>
          </div>

          <div className="relative border-l-2 border-[#C2A349]/30 ml-4 md:ml-0 md:border-l-0 md:grid md:grid-cols-5 md:gap-4 md:text-center">
            {[
              {
                step: "1. Intake",
                title: "Configurator Specs",
                desc: "Choose project size, rooms, grade, and aesthetic style.",
                time: "Day 1"
              },
              {
                step: "2. Survey",
                title: "On-Site Measure",
                desc: "Laser survey of structural dimensions & MEP checks.",
                time: "Day 2 - 3"
              },
              {
                step: "3. Design",
                title: "Mood boards & 3D",
                desc: "Receive customized layout drawings and material samples.",
                time: "Week 1"
              },
              {
                step: "4. Permits",
                title: "Developer NOCs",
                desc: "APIL manages approvals with Dubai Municipality & developers.",
                time: "Week 2"
              },
              {
                step: "5. Works",
                title: "Fit-out & Keys",
                desc: "Construction supervisor, cleanup, keys handover.",
                time: "Week 3 - 6"
              }
            ].map((t, idx) => (
              <div key={idx} className="relative pl-8 pb-10 md:pl-0 md:pb-0 md:pt-6">
                {/* Node indicator */}
                <div className="absolute left-[-9px] top-0 md:left-1/2 md:translate-x-[-50%] md:top-[-9px] w-4.5 h-4.5 rounded-full bg-[#C2A349] border-4 border-white shadow-sm" />
                
                {/* Horizontal line for desktop */}
                <div className="hidden md:block absolute top-[1px] left-0 right-0 h-0.5 bg-indigo-200 z-0" style={{ right: idx === 4 ? "50%" : "-50%", left: idx === 0 ? "50%" : "-50%" }} />

                <div className="space-y-1 relative z-10">
                  <span className="text-[#C2A349] font-bold text-xs uppercase block tracking-wider font-mono">{t.time}</span>
                  <h4 className="font-bold text-sm text-slate-800">{t.step}</h4>
                  <span className="font-semibold text-xs text-slate-500 block">{t.title}</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed max-w-[180px] md:mx-auto mt-2">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION: PORTFOLIO / CASE STUDIES */}
      <section className="py-24 bg-slate-50 border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">Client Case Studies</span>
            <h2 className="text-3xl font-bold font-figtree">Transformations in Dubai</h2>
            <p className="text-slate-600 text-sm">Review actual spatial transformations executed by our renovation teams.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {CASE_STUDIES.map((study, index) => (
              <div key={index} className="bg-white border border-slate-200 rounded-3xl p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[#C2A349] text-xs font-semibold uppercase tracking-wider">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{study.location}</span>
                  </div>
                  
                  <h4 className="font-bold text-base font-figtree text-slate-800 leading-snug">{study.type}</h4>
                  
                  <div className="flex gap-2 flex-wrap pt-1 text-[10px]">
                    <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-bold">
                      {study.style}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-bold">
                      Reno Time: {study.duration}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed pt-2">
                    {study.summary}
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-100 mt-6 flex items-center justify-between text-xs">
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <Check className="w-4 h-4 stroke-[3]" />
                    DM Approved
                  </span>
                  <span className="text-[#C2A349] font-bold flex items-center gap-1">
                    <Wrench className="w-4 h-4" />
                    Bespoke Fitting
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQS */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">Help Center</span>
            <h2 className="text-3xl font-bold font-figtree">Frequently Asked Questions</h2>
            <p className="text-slate-600 text-sm">Answers to critical questions regarding renovations in Dubai.</p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="border border-slate-200 rounded-2xl bg-[#FAF9F6]/40 overflow-hidden">
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-6 py-5 text-left font-bold text-sm md:text-base flex items-center justify-between gap-4 text-slate-800 hover:text-slate-900 focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <div className="shrink-0 p-1 bg-white rounded-lg border border-slate-200">
                    {openFaq === idx ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {openFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-6 text-xs md:text-sm text-slate-600 leading-relaxed border-t border-slate-150 pt-4 bg-white">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 bg-slate-50">
        <div className="custom-container">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl font-bold font-figtree">Loved By Homeowners in Dubai</h2>
            <p className="text-slate-600 text-sm">Hear from clients who converted their spaces with APIL design platform.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote: "The multi-step planning tool helped us outline our Dubai Marina penthouse layout. Combining modern style selection with grade options streamlined our process completely.",
                name: "Sarah Johnson",
                role: "Marina Penthouse Owner"
              },
              {
                quote: "APIL took our custom studio requests, coordinated the site visit, and executed it on-time. The design and layout mapping made details so easy to specify.",
                name: "Michael Lee",
                role: "Business Bay Studio"
              },
              {
                quote: "I appreciated the transparency in material quality selection. We chose Grade B finishes, and they matched the high standard and budget constraints.",
                name: "Emma Wilson",
                role: "Palm Jumeirah Villa"
              }
            ].map((t, idx) => (
              <div key={idx} className="bg-white border border-slate-100 rounded-2xl p-8 space-y-4 shadow-sm hover:shadow-md transition">
                <div className="flex text-amber-400 text-sm">★★★★★</div>
                <p className="text-slate-600 italic text-xs leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold font-figtree text-xs text-slate-800">{t.name}</h4>
                    <p className="text-[10px] text-slate-500">{t.role}</p>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-700 border border-slate-200">
                    {t.name.split(" ").map(n => n[0]).join("")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER & QUICK START CARD */}
      <section className="py-24 bg-[#071120] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(79,70,229,0.18),transparent_50%)]" />
        <div className="custom-container relative z-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-3xl md:text-4xl font-extrabold font-figtree">Ready to Start Planning Your Space?</h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Use our interactive Project Configurator to select rooms, set size criteria, and specify design styles. We will construct a proposal layout package based on your preferences.
            </p>
            <div className="flex gap-3 items-center text-xs text-slate-400">
              <Info className="w-5 h-5 text-[#C2A349]/80 shrink-0" />
              <span>It takes less than 3 minutes to submit. No commitment required.</span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl text-center space-y-6">
            <span className="text-[10px] font-bold text-amber-200 uppercase tracking-widest block">Intake Configurator</span>
            <h3 className="text-xl font-bold font-figtree">Select Spaces, Quality Finish & Styles</h3>
            <p className="text-xs text-slate-300 leading-relaxed">Submit specifications directly to planners.</p>
            <Link
              href="/interior-design/configurator"
              className="w-full text-center block py-4 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white text-sm font-bold rounded-xl transition duration-300 shadow-lg shadow-[#C2A349]/10"
            >
              Configure Your Design
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
