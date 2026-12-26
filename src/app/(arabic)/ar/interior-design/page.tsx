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
  Bed,
} from "lucide-react";

// FAQ Data
const FAQS = [
  {
    q: "هل تتولون إجراءات الموافقات والتراخيص مع بلدية دبي ودائرة الأراضي والمطورين؟",
    a: "نعم، يتولى استوديو أبيل كافة موافقات المخططات الإنشائية والأعمال الكهروميكانيكية (MEP) مع بلدية دبي، والدفاع المدني، ودائرة الأراضي والأملاك (DLD)، والمطورين الرئيسيين (إعمار، نخيل، داماك، وغيرها) قبل بدء أي أعمال تنفيذية.",
  },
  {
    q: "كم من الوقت يستغرق تجديد وتصميم الشقة أو الفيلا؟",
    a: "تستغرق أعمال تجديد الشقق القياسية (التشطيب والتأثيث) بين ٣ إلى ٥ أسابيع. أما تجديدات الفلل الكبرى التي تتطلب توسعات إنشائية أو تعديلات هيكلية فتستغرق من ٦ إلى ١٠ أسابيع.",
  },
  {
    q: "هل يمكنني تخصيص وتعديل المواد المختارة في درجات الجودة؟",
    a: "بالتأكيد، تُعتبر درجات الجودة دليلاً استرشادياً للتشطيبات والميزانيات. وخلال جلستك الاستشارية، يمكنك المزج والتخصيص بحرية (مثلاً رخام فئة A للمطبخ، مع أرضيات فئة B لغرف النوم).",
  },
  {
    q: "ما هو الضمان المقدم على الأعمال التنفيذية والمواد؟",
    a: "نقدم ضماناً شاملاً لمدة عام على تشطيبات الفئة C، وضماناً لمدة عامين على الفئة B، وضماناً حصرياً لمدة ٥ سنوات على الأعمال الإنشائية وتشطيبات الفئة A النخبوية.",
  },
];

// Styles Detail Data
const STYLES_DETAILS = [
  {
    id: "modern",
    name: "الطراز العصري الحديث",
    tagline: "خطوط هندسية جريئة، مساحات زجاجية، ولمسات معمارية بارزة.",
    desc: "يركز على تعظيم الإضاءة الطبيعية، والإنارة المخفية في الأسقف، وألواح البورسلين الكبيرة، وجدران التلفزيون المدمجة مع تباين راقٍ بين درجات الفحم وخشب البلوط الدافئ.",
    features: [
      "إنارة خطية مخفية",
      "خزائن معلقة عصرية",
      "تفاصيل معدنية هندسية",
      "ألوان أساسية غير لامعة",
    ],
  },
  {
    id: "minimalist",
    name: "الأناقة البسيطة (المينيماليزم)",
    tagline: "مساحات خالية من الفوضى، فخامة هادئة، وبساطة عملية.",
    desc: "يعتمد على الأبواب المخفية، والخزائن بدون مقابض، وتكسيات الميكروسمنت، والستائر الكتانية الانسيابية مع التركيز على نقاء المساحة وتناغم الملامس.",
    features: [
      "نجارة وأبواب بدون مقابض",
      "تكسيات ميكروسمنت ناعمة",
      "فواصل جدارية انسيابية",
      "مساحات تخزين مدمجة ومخفية",
    ],
  },
  {
    id: "luxury",
    name: "الفخامة النخبوية / آرت ديكو",
    tagline: "أحجار ورخام نادر، لمسات نحاسية ذهبية، وتنجيد مخملي فاخر.",
    desc: "يدمج الرخام الإيطالي المتطابق (Bookmatched)، وخزائن الخشب المصقولة عالية اللمعان، والألواح الخشبية العازلة للصوت، مع ثريات مخصصة تمثل قمة الحرفية.",
    features: [
      "ألواح رخام إيطالي متناظر",
      "تطعيمات نحاسية مخصصة",
      "تكسيات جدارية مخملية وصوتية",
      "غرف ملابس (Walk-in) فاخرة",
    ],
  },
  {
    id: "scandinavian",
    name: "الطراز الاسكندنافي الدافئ",
    tagline: "أخشاب البتولا الفاتحة، منسوجات دافئة، وتناغم طبيعي.",
    desc: "يمنح منزلك أجواء مريحة ومشرقة باستخدام أخشاب البلوط والرماد الفاتحة، والأنسجة المحبوكة، والنباتات الداخلية، مع درجات ألوان الباستيل الهادئة.",
    features: [
      "تشطيبات أخشاب البلوط الفاتحة",
      "سجاد صوفي طبيعي الملمس",
      "ألوان ترابية وباستيل مريحة",
      "مساحات خضراء ونباتات طبيعية",
    ],
  },
  {
    id: "classic",
    name: "الكلاسيكي التقليدي",
    tagline: "بانوهات جدارية راقية، كرانيش أسقف، وخشب الجوز الغني.",
    desc: "يجمع بين التناسق المعماري، وألواح البانوهات الجدارية الكلاسيكية، وطاولات خشب الجوز الفاخرة، مع مقاعد تشيسترفيلد المنجدة بأناقة أبدية.",
    features: [
      "بانوهات جدارية كلاسيكية",
      "كرانيش وأفاريز أسقف متقنة",
      "تنجيد جلدي كابيتونيه فاخر",
      "أخشاب جوز طبيعية دافئة",
    ],
  },
];

// Grade Comparison Details
const GRADES_COMPARISON = [
  {
    grade: "الفئة C - القياسية",
    priceRange: "٣٠٠ - ٥٠٠ د.إ / قدم²",
    tagline: "اقتصادية وعالية التحمل",
    flooring: "بورسلين قياسي أو بلاط سيراميك تجاري عالي الجودة.",
    woodwork: "ألواح ميلامين صديقة للبيئة وإطارات MDF متينة.",
    fittings: "خلاطات وأطقم صحية محلية معتمدة بجودة ممتازة.",
    smartHome: "غير مشمول (تجهيزات كهربائية يدوية قياسية).",
    warranty: "ضمان شامل لمدة عام على كافة التركيبات.",
    cta: "مثالية للعقارات الاستثمارية والتأجير والتجديد السريع.",
  },
  {
    grade: "الفئة B - المتميزة",
    priceRange: "٦٠٠ - ٩٠٠ د.إ / قدم²",
    tagline: "فخامة متوسطة وتشطيبات مخصصة",
    flooring: "ألواح بورسلين كبيرة الحجم أو خشب باركيه هندسي.",
    woodwork: "خزائن قشرة خشب طبيعي مع مفصلات إغلاق هادئ (Soft-close).",
    fittings: "أطقم صحية عالمية من علامات تجارية رائدة (Kohler, Grohe).",
    smartHome: "دمج اختياري لأنظمة الإضاءة الذكية والتحكم بالتكييف.",
    warranty: "ضمان متميز لمدة عامين على الأعمال الإنشائية والتشطيبات.",
    cta: "مثالية للمساكن العائلية الباحثة عن الجودة والأناقة.",
  },
  {
    grade: "الفئة A - النخبوية",
    priceRange: "+١,٠٠٠ د.إ / قدم²",
    tagline: "تصاميم حصرية ومواد نادرة فائقة الفخامة",
    flooring: "رخام إيطالي مستورد أو أرضيات باركيه خشب بلوط صلب.",
    woodwork: "نجارة إيطالية مخصصة، طلاء لاكيه عالي اللمعان، وقشور بلوط فاخرة.",
    fittings: "تجهيزات ألمانية فاخرة من أعلى المستويات (Hansgrohe, Axor).",
    smartHome: "أتمتة ذكية متكاملة (تحكم صوتي، إضاءة، ستائر، وتكييف).",
    warranty: "ضمان نخبوي شامل لمدة ٥ سنوات على الهيكل والمواد.",
    cta: "مصممة للشقق الفاخرة، البنتهاوس، والفلل والقصور الحصرية.",
  },
];

// Room Specific Services
const ROOM_SERVICES = [
  {
    title: "تجديد وتصميم المطابخ",
    desc: "خزائن مفصلة مع آليات إغلاق Blum الألمانية، أسطح كوارتز انسيابية، مساحات تخزين مدمجة، وشفاطات تهوية عالية الكفاءة.",
    icon: Coffee,
  },
  {
    title: "تصميم الحمامات الفاخرة",
    desc: "أحواض استحمام قائمة بذاتها، دش مطري مع قنوات تصريف خطية، مرايا ذكية، وخزائن مغاسل معلقة بتشطيبات راقية.",
    icon: Bath,
  },
  {
    title: "تجديد غرف المعيشة والصالونات",
    desc: "جدران تلفزيون مخصصة، تكسيات خشبية عازلة للصوت، أسقف مضيئة انسيابية، وجلسات كنب مريحة مصممة حسب المقاس.",
    icon: Home,
  },
  {
    title: "تصميم أجنحة النوم الرئيسية",
    desc: "غرف ملابس مدمجة (Walk-in)، خلفيات سرير منجدة تمتد للسقف، إضاءة مريحة خافتة، وأرضيات باركيه دافئة.",
    icon: Bed,
  },
  {
    title: "تنسيق الشرفات والمساحات الخارجية",
    desc: "أرضيات خشب بلاستيكي معالج (WPC)، جدران خضراء عمودية، هياكل برجولات عصرية، وجلسات خارجية مقاومة للطقس.",
    icon: Sparkles,
  },
];

// Factory Sourcing Specifications
const SOURCING_SPECIFICATIONS = [
  {
    title: "الرخام الإيطالي النادر",
    desc: "استيراد مباشر لألواح رخام كرارا، كالاكاتا، ونيرو ماركينا من أفضل المقالع الإيطالية.",
    origin: "إيطاليا",
  },
  {
    title: "الإكسسوارات الألمانية",
    desc: "مفصلات ومجاري أدراج بنظام إغلاق هادئ وأنظمة رفع متطورة من شركتي Blum وHafele.",
    origin: "ألمانيا",
  },
  {
    title: "الأخشاب المستدامة المعتمدة",
    desc: "قشور وألواح خشب البلوط والجوز والتيك المعالج المعتمد بشهادة الاستدامة العالمية FSC.",
    origin: "معتمد دولياً FSC",
  },
  {
    title: "الأقمشة الفاخرة عالية التحمل",
    desc: "كتان ومخمل مقاوم للبقع وأنسجة مزدوجة مخصصة لتنجيد المقاعد وخلفيات الأسرة الفاخرة.",
    origin: "بلجيكا",
  },
];

// Case Studies Portfolios
const CASE_STUDIES = [
  {
    location: "بنتهاوس دبي مارينا",
    type: "تجديد وتأثيث شقة فاخرة",
    style: "عصري فاخر",
    duration: "٤٫٥ أسابيع",
    summary:
      "إعادة توزيع مساحة ٢,٥٠٠ قدم مربع لتشمل مطبخاً مفتوحاً مع شلالات كوارتز، وغرفة ملابس ماستر، وألواح رخام إيطالي متناظرة.",
  },
  {
    location: "فيلا سيغنتشر - نخلة جميرا",
    type: "توسعة وتشطيب فيلا متكامل",
    style: "اسكندنافي بسيط (Hygge)",
    duration: "٨ أسابيع",
    summary:
      "توسعة جناح المعيشة بالكامل، واستبدال الأرضيات بباركيه البلوط الصلب، ودمج نظام تحكم ذكي كامل بالإضاءة والستائر.",
  },
  {
    location: "مكتب تنفيذي - الخليج التجاري",
    type: "تشطيب وتجهيز مساحة مكتبية",
    style: "بسيط / صناعي حديث",
    duration: "٣ أسابيع",
    summary:
      "تصميم مساحات عمل مفتوحة مع أرضيات ميكروسمنت، وألواح خشب عازلة للصوت، وقواطع اجتماعات معيارية، وتمديدات مخفية.",
  },
];

export default function InteriorDesignLandingPage() {
  const [activeStyle, setActiveStyle] = useState("modern");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div
      className="bg-[#FAF9F6] min-h-screen text-slate-900 font-inter antialiased"
      dir="rtl"
    >
      {/* HERO SECTION */}
      <section className="relative min-h-[95vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://d2vz8s9a2x55ru.cloudfront.net/hero-image/2026/05/greenz_1777878710.webp"
            alt="استوديو أبيل للتصميم الداخلي الفاخر في دبي"
            fill
            priority
            unoptimized
            className="object-cover brightness-[0.65] transform scale-100 transition-all duration-[3000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-slate-950/85 via-slate-950/60 to-transparent" />
        </div>

        <div className="custom-container relative z-10 w-full grid lg:grid-cols-12 gap-12 items-center py-20">
          <div className="lg:col-span-7 space-y-6 text-white text-right">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C2A349]/25 backdrop-blur-md border border-[#C2A349]/30 text-amber-100 text-xs sm:text-sm font-semibold tracking-wider uppercase"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              استوديو التشطيب والتصميم الداخلي الرائد في دبي
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-figtree leading-tight text-balance"
            >
              صمّم مساحات فاخرة تنبض بالحياة مع استوديو أبيل
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed max-w-2xl text-balance"
            >
              حلول تصميم داخلي مخصصة وتجديد متكامل بنظام تسليم المفتاح في دبي.
              خطط لمساحاتك، واكتشف درجات المواد، واحصل على وضوح كامل لمشروعك عبر
              أداة التكوين التفاعلية خطوة بخطوة.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="flex flex-col sm:flex-row gap-4 pt-4"
            >
              <Link
                href="/ar/interior-design/configurator"
                className="group px-8 py-4 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition duration-300 shadow-lg shadow-[#C2A349]/25 flex items-center justify-center gap-2 text-center"
              >
                ابدأ مشروعك الآن
                <ArrowRight className="w-5 h-5 group-hover:-translate-x-1 transition-transform rotate-180" />
              </Link>
              <Link
                href="/ar/interior-design/configurator"
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition duration-300 border border-white/20 backdrop-blur-sm text-center"
              >
                احجز استشارة مجانية
              </Link>
            </motion.div>
          </div>

          {/* Side Info Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="lg:col-span-5 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-white space-y-6 shadow-2xl text-right"
          >
            <h3 className="text-xl font-bold font-figtree border-b border-white/10 pb-4 tracking-wide text-amber-200 uppercase text-xs">
              لماذا تختار أبيل للتصميم الداخلي؟
            </h3>

            <div className="space-y-6">
              {[
                {
                  title: "تراخيص وموافقات رسمية معتمدة",
                  desc: "نتولى كافة الموافقات مع بلدية دبي، ودائرة الأراضي (DLD)، والدفاع المدني، ومطوري العقارات.",
                  icon: ShieldCheck,
                },
                {
                  title: "شفافية مطلقة في جودة المواد",
                  desc: "حدد معايير الجودة بدقة من خلال فئات التشطيب القياسية والمتميزة والنخبوية.",
                  icon: Award,
                },
                {
                  title: "نقطة تواصل مباشرة وشاملة",
                  desc: "مسؤول مشروع متخصص يشرف على المخططات، والنجارة، والتشطيب، وحتى تسليم المفتاح.",
                  icon: Sliders,
                },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4 items-start">
                  <div className="p-2.5 rounded-xl bg-[#C2A349]/25 border border-[#C2A349]/20 text-amber-200 shrink-0">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-sm">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 grid grid-cols-2 gap-4 text-center border-t border-white/10 text-slate-200">
              <div>
                <span className="block text-2xl font-bold text-[#C2A349]/80 font-mono">
                  +٥,٠٠٠
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  مساحة تم تجديدها
                </span>
              </div>
              <div>
                <span className="block text-2xl font-bold text-[#C2A349]/80 font-mono">
                  +١,٢٠٠
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  مهندس وخبير متخصص
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CORE SERVICES */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">
              خبرة هندسية وتصميم مخصص
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-figtree">
              حلول تجديد وتشطيب متكاملة (تسليم المفتاح)
            </h2>
            <p className="text-slate-600 text-sm md:text-base leading-relaxed">
              من الفكرة الأولية والمخططات وحتى استخراج الرخص وتسليم المفتاح،
              يقدم استوديو أبيل تصاميم أنيقة بأعلى درجات الالتزام والجودة في
              دبي.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: "٠١",
                title: "تخطيط وتوزيع المساحات",
                desc: "تخطيط تفاعلي ذكي يحدد غرفك، ومساحات التخزين، وتوزيع الإضاءة وتفاصيل الطراز.",
                icon: Sliders,
              },
              {
                step: "٠٢",
                title: "تحديد درجات المواد",
                desc: "اختيار شفاف للمواد يشمل الفئات الاقتصادية المتينة، أو العلامات المتميزة، أو الفخامة الحصرية.",
                icon: Award,
              },
              {
                step: "٠٣",
                title: "المعاينة الهندسية الميدانية",
                desc: "يقوم فريقنا الهندسي بزيارة مجانية للموقع لرفع المقاسات الدقيقة بالليزر وفحص التمديدات.",
                icon: MapPin,
              },
              {
                step: "٠٤",
                title: "التنفيذ وتسليم المفتاح",
                desc: "إدارة شاملة للمشتريات، وإشراف هندسي ميداني على البناء، والتنظيف الشامل وتسليم المفاتيح.",
                icon: ShieldCheck,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="relative bg-[#FAF9F6] border border-slate-100 rounded-2xl p-8 hover:shadow-xl hover:bg-white hover:border-[#C2A349]/20 transition-all duration-300 group text-right"
              >
                <span className="absolute top-6 left-8 text-5xl font-black text-slate-200/50 group-hover:text-indigo-100 transition-colors font-mono">
                  {item.step}
                </span>
                <div className="p-3.5 rounded-xl bg-[#C2A349]/5 text-[#C2A349] inline-block mb-6">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold mb-3 font-figtree">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION: ROOM-BY-ROOM RENOVATION SERVICES */}
      <section className="py-24 bg-[#FAF9F6] border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">
              تخصصات معمارية وحلول غرف
            </span>
            <h2 className="text-3xl font-bold font-figtree">
              خدمات التجديد والتصميم لكل غرفة
            </h2>
            <p className="text-slate-600 text-sm">
              نقدم خطط تعديل وتصميم مخصصة لكل ركن وزاوية في شقتك أو فيلتك.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {ROOM_SERVICES.map((serv, index) => {
              const IconComp = serv.icon;
              return (
                <div
                  key={index}
                  className="bg-white border border-slate-200/80 rounded-2xl p-8 space-y-4 shadow-sm hover:shadow-md transition text-right"
                >
                  <div className="p-3 bg-[#C2A349]/5 rounded-xl inline-block text-[#C2A349]">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold font-figtree text-slate-800">
                    {serv.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {serv.desc}
                  </p>
                </div>
              );
            })}

            {/* CTA filler card */}
            <div className="bg-gradient-to-tr from-slate-900 to-slate-950 text-white rounded-2xl p-8 flex flex-col justify-between shadow-sm text-right">
              <div className="space-y-2">
                <span className="text-xs font-bold tracking-widest text-amber-200 uppercase block">
                  مخطط وتصميم مخصص
                </span>
                <h3 className="text-lg font-bold font-figtree">
                  هل لديك فكرة محددة لغرفة معينة؟
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  أضف مساحات وغرفاً مخصصة مباشرة عبر أداة التكوين التفاعلية
                  لمشروعك.
                </p>
              </div>
              <Link
                href="/ar/interior-design/configurator"
                className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-white hover:text-amber-100 transition"
              >
                الانتقال إلى المكوّن التفاعلي
                <ArrowRight className="w-4 h-4 rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STYLES SHOWCASE */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">
              جماليات التصميم الداخلي
            </span>
            <h2 className="text-3xl font-bold font-figtree">
              اختر نمط وطراز التصميم المفضل لديك
            </h2>
            <p className="text-slate-600 text-sm">
              استكشف أنماط التصميم الرئيسية التي نقدمها للشقق والفلل الفاخرة في
              دبي.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            {/* Style list selector */}
            <div className="lg:col-span-4 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 bg-slate-200/40 p-2 rounded-2xl max-h-fit">
              {STYLES_DETAILS.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setActiveStyle(style.id)}
                  className={`px-5 py-4 rounded-xl text-right font-bold text-sm transition shrink-0 lg:shrink flex items-center justify-between gap-3 ${
                    activeStyle === style.id
                      ? "bg-white text-[#C2A349] shadow-sm"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
                  }`}
                >
                  <span>{style.name}</span>
                  <ArrowRight
                    className={`w-4 h-4 transition-transform rotate-180 hidden lg:block ${activeStyle === style.id ? "translate-x-0" : "translate-x-1 opacity-0"}`}
                  />
                </button>
              ))}
            </div>

            {/* Style details showcase card */}
            <div className="lg:col-span-8 bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm flex flex-col justify-between min-h-[350px] text-right">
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
                        <span className="text-[#C2A349] font-semibold text-sm uppercase tracking-wide">
                          النمط الجمالي
                        </span>
                        <h3 className="text-2xl font-bold font-figtree text-slate-800">
                          {style.name}
                        </h3>
                        <p className="text-sm italic font-medium text-slate-500">
                          {style.tagline}
                        </p>
                        <p className="text-sm text-slate-600 leading-relaxed text-balance">
                          {style.desc}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          المواصفات والعناصر الأساسية
                        </h4>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          {style.features.map((f, i) => (
                            <div
                              key={i}
                              className="flex gap-2 items-center text-slate-700"
                            >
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
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">
              التوريد والشراء العالمي
            </span>
            <h2 className="text-3xl font-bold font-figtree">
              استيراد مباشر من المصانع العالمية
            </h2>
            <p className="text-slate-600 text-sm">
              نتعامل مباشرة مع كبرى المصانع والموردين العالميين لإلغاء هوامش
              الوسطاء وضمان أعلى جودة للمواد الفاخرة.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {SOURCING_SPECIFICATIONS.map((spec, index) => (
              <div
                key={index}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-3 shadow-sm hover:-translate-y-1 transition duration-300 text-right"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-[#C2A349] bg-[#C2A349]/5 px-2.5 py-1 rounded-md tracking-wider">
                    {spec.origin}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-800 font-figtree">
                  {spec.title}
                </h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {spec.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GRADES COMPARISON */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">
              شفافية الميزانيات والمواصفات
            </span>
            <h2 className="text-3xl font-bold font-figtree">
              درجات جودة المواد والتشطيبات
            </h2>
            <p className="text-slate-600 text-sm">
              نصنف الأعمال الإنشائية ومواد التشطيب إلى ثلاث درجات واضحة لضمان
              تقديرات أسعار شفافة ودقيقة.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-stretch">
            {GRADES_COMPARISON.map((g, idx) => (
              <div
                key={idx}
                className="border border-slate-200/80 rounded-3xl p-8 hover:shadow-xl transition-all flex flex-col justify-between bg-slate-50/30 hover:bg-white hover:border-[#C2A349]/20 text-right"
              >
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#C2A349] tracking-widest uppercase block">
                      {g.tagline}
                    </span>
                    <h3 className="text-xl font-bold font-figtree text-slate-800">
                      {g.grade}
                    </h3>
                    <div className="text-lg font-mono font-extrabold bg-[#C2A349]/5 border border-[#C2A349]/20/50 text-[#b0923e] px-4 py-2 rounded-xl inline-block mt-2">
                      {g.priceRange}
                    </div>
                  </div>

                  <div className="space-y-4 text-xs text-slate-600 border-t border-slate-100 pt-4">
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">
                        الأرضيات والبلاط
                      </span>
                      <p>{g.flooring}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">
                        أعمال النجارة والخزائن
                      </span>
                      <p>{g.woodwork}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">
                        الأطقم والتجهيزات الصحية
                      </span>
                      <p>{g.fittings}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">
                        الأتمتة والمنزل الذكي
                      </span>
                      <p>{g.smartHome}</p>
                    </div>
                    <div className="flex items-center gap-2 text-[#C2A349] font-semibold bg-[#C2A349]/25 px-3 py-2 rounded-lg">
                      <Clock className="w-4 h-4" />
                      <span>{g.warranty}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100 mt-8">
                  <p className="text-xs text-slate-400 italic mb-4 leading-relaxed">
                    {g.cta}
                  </p>
                  <Link
                    href="/ar/interior-design/configurator"
                    className="w-full text-center block px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
                  >
                    اختر هذه الفئة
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
          <div className="lg:col-span-7 space-y-6 text-right">
            <span className="text-xs font-bold text-[#C2A349]/80 uppercase tracking-widest block">
              تخطيط مجاني بدون أي التزام
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-figtree">
              مخرجات الاستشارة المجانية في اليوم الأول
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              عند إرسال متطلباتك وحجز جلسة المراجعة الهاتفية، يقوم فريق التصميم
              لدينا بإعداد مسودة متكاملة لمشروعك مجاناً بالكامل.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              {[
                {
                  title: "لوحة أفكار وألوان مخصصة (Mood Board)",
                  desc: "لوحة مراجع وتناسق ألوان مستوحاة من نمط التصميم الذي اخترته.",
                },
                {
                  title: "مخطط توزيع ثنائي الأبعاد (2D Layout)",
                  desc: "مخطط فراغي أولي يوضح توزيع الأثاث ومسارات الحركة.",
                },
                {
                  title: "تقدير تفصيلي للتكاليف والميزانية",
                  desc: "جدول كميات وتقدير للمواد والتشطيبات بناءً على مساحة عقارك.",
                },
                {
                  title: "دراسة الجدوى ومطابقة التراخيص",
                  desc: "مراجعة متطلبات ترخيص المطور والبلدية لضمان سلامة التنفيذ.",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="border border-white/10 rounded-xl p-4 bg-white/5 space-y-1"
                >
                  <h4 className="font-bold text-white flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 stroke-[3]" />
                    {item.title}
                  </h4>
                  <p className="text-slate-400 text-[10px] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white text-slate-900 rounded-3xl p-8 space-y-6 shadow-2xl text-center">
            <div className="p-3 bg-[#C2A349]/5 text-[#C2A349] rounded-2xl inline-block">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-figtree">
              هل أنت جاهز لاستلام مقترحك المجاني؟
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              استخدم أداة التكوين التفاعلية لتحديد احتياجاتك وتنزيل تقرير
              المواصفات الخاص بمشروعك فوراً.
            </p>
            <Link
              href="/ar/interior-design/configurator"
              className="block w-full py-4 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition duration-300 shadow-md"
            >
              احصل على المخطط المجاني لمشروعك
            </Link>
          </div>
        </div>
      </section>

      {/* PROCESS TIMELINE */}
      <section className="py-24 bg-white border-b border-slate-100">
        <div className="custom-container">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">
              مراحل وخطوات التنفيذ
            </span>
            <h2 className="text-3xl font-bold font-figtree">
              الجدول الزمني لتجديد وتشطيب عقارك
            </h2>
            <p className="text-slate-600 text-sm">
              كيف نحوّل اختياراتك في المكوّن التفاعلي إلى مساحة مكتملة وجاهزة
              للاستخدام في دبي.
            </p>
          </div>

          <div className="relative border-r-2 border-[#C2A349]/30 mr-4 md:mr-0 md:border-r-0 md:grid md:grid-cols-5 md:gap-4 md:text-center">
            {[
              {
                step: "١. تحديد المواصفات",
                title: "المكوّن التفاعلي",
                desc: "اختر مساحة المشروع، والغرف، وفئة المواد، والطراز المفضل.",
                time: "اليوم ١",
              },
              {
                step: "٢. المعاينة الميدانية",
                title: "الرفع المساحي بالليزر",
                desc: "معاينة هندسية دقيقة للمقاسات الإنشائية والتمديدات الكهروميكانيكية.",
                time: "اليوم ٢ - ٣",
              },
              {
                step: "٣. التصميم والمخططات",
                title: "لوحات ثلاثية الأبعاد 3D",
                desc: "استلام المخططات المعمارية التنفيذية وعينات المواد الحقيقية.",
                time: "الأسبوع ١",
              },
              {
                step: "٤. التراخيص والموافقات",
                title: "شهادات عدم الممانعة (NOC)",
                desc: "يتولى فريق أبيل استخراج الموافقات من بلدية دبي والمطورين.",
                time: "الأسبوع ٢",
              },
              {
                step: "٥. التنفيذ والتسليم",
                title: "التشطيب وتسليم المفتاح",
                desc: "إشراف هندسي يومي، تنظيف شامل، وتسليم المفتاح جاهزاً للسكن.",
                time: "الأسبوع ٣ - ٦",
              },
            ].map((t, idx) => (
              <div
                key={idx}
                className="relative pr-8 pb-10 md:pr-0 md:pb-0 md:pt-6"
              >
                {/* Node indicator */}
                <div className="absolute right-[-9px] top-0 md:right-auto md:left-1/2 md:translate-x-[-50%] md:top-[-9px] w-4.5 h-4.5 rounded-full bg-[#C2A349] border-4 border-white shadow-sm" />

                {/* Horizontal line for desktop */}
                <div
                  className="hidden md:block absolute top-[1px] left-0 right-0 h-0.5 bg-indigo-200 z-0"
                  style={{
                    right: idx === 4 ? "50%" : "-50%",
                    left: idx === 0 ? "50%" : "-50%",
                  }}
                />

                <div className="space-y-1 relative z-10">
                  <span className="text-[#C2A349] font-bold text-xs uppercase block tracking-wider font-mono">
                    {t.time}
                  </span>
                  <h4 className="font-bold text-sm text-slate-800">{t.step}</h4>
                  <span className="font-semibold text-xs text-slate-500 block">
                    {t.title}
                  </span>
                  <p className="text-[11px] text-slate-500 leading-relaxed max-w-[180px] md:mx-auto mt-2">
                    {t.desc}
                  </p>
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
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">
              دراسات حالة وقصص نجاح العملاء
            </span>
            <h2 className="text-3xl font-bold font-figtree">
              تحولات معمارية استثنائية في دبي
            </h2>
            <p className="text-slate-600 text-sm">
              استعرض نماذج حقيقية لمشاريع تم تصميمها وتنفيذها بواسطة فرق استوديو
              أبيل.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {CASE_STUDIES.map((study, index) => (
              <div
                key={index}
                className="bg-white border border-slate-200 rounded-3xl p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition text-right"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[#C2A349] text-xs font-semibold uppercase tracking-wider">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{study.location}</span>
                  </div>

                  <h4 className="font-bold text-base font-figtree text-slate-800 leading-snug">
                    {study.type}
                  </h4>

                  <div className="flex gap-2 flex-wrap pt-1 text-[10px]">
                    <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-bold">
                      {study.style}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-bold">
                      مدة التنفيذ: {study.duration}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed pt-2">
                    {study.summary}
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-100 mt-6 flex items-center justify-between text-xs">
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <Check className="w-4 h-4 stroke-[3]" />
                    معتمد من بلدية دبي
                  </span>
                  <span className="text-[#C2A349] font-bold flex items-center gap-1">
                    <Wrench className="w-4 h-4" />
                    تشطيب مخصص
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
            <span className="text-[#C2A349] font-bold uppercase tracking-wider text-xs">
              مركز المساعدة والإجابات
            </span>
            <h2 className="text-3xl font-bold font-figtree">الأسئلة الشائعة</h2>
            <p className="text-slate-600 text-sm">
              إجابات وافية على أهم الاستفسارات حول التجديد والتصميم الداخلي في
              دبي.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-2xl bg-[#FAF9F6]/40 overflow-hidden text-right"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-6 py-5 text-right font-bold text-sm md:text-base flex items-center justify-between gap-4 text-slate-800 hover:text-slate-900 focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <div className="shrink-0 p-1 bg-white rounded-lg border border-slate-200">
                    {openFaq === idx ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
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
                      <div className="px-6 pb-6 text-xs md:text-sm text-slate-600 leading-relaxed border-t border-slate-150 pt-4 bg-white text-right">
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
            <h2 className="text-3xl font-bold font-figtree">
              آراء وثقة أصحاب المنازل في دبي
            </h2>
            <p className="text-slate-600 text-sm">
              استمع إلى تجارب عملائنا الذين حوّلوا مساحاتهم مع منصة وتصاميم
              أبيل.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote:
                  "أداة التخطيط ساعدتنا بشكل كبير في رسم مسودة شقة البنتهاوس في دبي مارينا. دمج اختيار الطراز مع درجات المواد سهّل علينا اتخاذ القرار وتوفير الوقت والميزانية.",
                name: "سارة جونسون",
                role: "مالكة بنتهاوس في مارينا",
              },
              {
                quote:
                  "تعاملت أبيل مع متطلبات الاستوديو المخصص بكل احترافية، وتمت المعاينة والتنفيذ في الموعد المحدد تماماً. وضوح المخططات جعل تحديد التفاصيل غاية في السهولة.",
                name: "مايكل لي",
                role: "مالك استوديو في الخليج التجاري",
              },
              {
                quote:
                  "أعجبتني الشفافية العالية في اختيار درجات المواد. اخترنا تشطيبات الفئة B، وكانت مطابقة تماماً لأعلى معايير الجودة وبالميزانية المتفق عليها دون أي زيادات خفية.",
                name: "إيما ويلسون",
                role: "مالكة فيلا في نخلة جميرا",
              },
            ].map((t, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-100 rounded-2xl p-8 space-y-4 shadow-sm hover:shadow-md transition text-right"
              >
                <div className="flex text-amber-400 text-sm">★★★★★</div>
                <p className="text-slate-600 italic text-xs leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold font-figtree text-xs text-slate-800">
                      {t.name}
                    </h4>
                    <p className="text-[10px] text-slate-500">{t.role}</p>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-700 border border-slate-200">
                    {t.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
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
          <div className="lg:col-span-7 space-y-6 text-right">
            <h2 className="text-3xl md:text-4xl font-extrabold font-figtree">
              هل أنت مستعد لبدء تصميم وتجديد مساحتك؟
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              استخدم أداة التكوين التفاعلية لاختيار الغرف، وتحديد معايير
              المساحة، واختيار نمط التصميم. سنقوم بإعداد باقة متكاملة من
              المقترحات والمخططات المناسبة لذوقك وميزانيتك.
            </p>
            <div className="flex gap-3 items-center text-xs text-slate-400">
              <Info className="w-5 h-5 text-[#C2A349]/80 shrink-0" />
              <span>
                يستغرق ملء النموذج أقل من ٣ دقائق. لا يتطلب أي التزام مسبق.
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl text-center space-y-6">
            <span className="text-[10px] font-bold text-amber-200 uppercase tracking-widest block">
              المكوّن التفاعلي
            </span>
            <h3 className="text-xl font-bold font-figtree">
              اختر المساحات، وجودة التشطيب، والأنماط
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              أرسل مواصفاتك مباشرة إلى المهندسين والمخططين.
            </p>
            <Link
              href="/ar/interior-design/configurator"
              className="w-full text-center block py-4 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white text-sm font-bold rounded-xl transition duration-300 shadow-lg shadow-[#C2A349]/10"
            >
              ابدأ تكوين وتصميم مساحتك
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
