import type { Metadata } from "next";
import Link from "next/link";
import {
  DollarSign,
  Calendar,
  Home,
  FileText,
  ArrowUpRight,
  Users,
  Shield,
  Zap,
  Target,
  Star,
  ChevronLeft,
} from "lucide-react";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";

export const metadata: Metadata = {
  alternates: {
    canonical: buildCanonicalUrl("/ar/tools"),
    languages: buildLanguageAlternates("/ar/tools"),
  },
};

const investorTools = [
  {
    title: "محاكي العائد على الاستثمار والتدفق النقدي",
    description:
      "تقدير فوري للتدفق النقدي، ومعدل الرسملة، وعائد النقد على النقد، ومعدل العائد الداخلي لأي عقار مع توقعات تفصيلية لمدة ٢٥ عاماً.",
    icon: DollarSign,
    link: "/ar/tools/roi",
    features: [
      "توقعات مالية لـ ٢٥ عاماً",
      "تحليل معدل الرسملة",
      "حسابات معدل العائد الداخلي",
      "سيناريوهات استثمارية مخصصة",
    ],
    stats: "يستخدمه أكثر من ١٥ ألف مستثمر",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "مُحسِّن خطط السداد",
    description:
      "عرض وتعديل جداول سداد العقارات على الخارطة لتحقيق أفضل عائد على الاستثمار ومقارنة هياكل السداد المختلفة.",
    icon: Calendar,
    link: "/ar/best-payment-plans",
    features: [
      "خيارات خطط سداد متعددة",
      "مقارنة العائد على الاستثمار",
      "تتبع مواعيد التسليم",
      "تخطيط الأقساط الشهرية",
    ],
    stats: "يُحسّن ٨٥٪ من صفقات على الخارطة",
    color: "from-green-500 to-green-600",
    bgColor: "bg-green-50",
    iconColor: "text-green-600",
  },
  {
    title: "محلل الإيجار مقابل الشراء",
    description:
      "قارن بين نتائج الإيجار والرهن العقاري لاتخاذ قرارات واثقة تشمل التكاليف الخفية وتكلفة الفرصة البديلة وبناء الثروة.",
    icon: Home,
    link: "/ar/mortgage",
    features: [
      "مقارنة على مدى ٥ سنوات",
      "تحليل التكاليف الخفية",
      "حساب تكلفة الفرصة البديلة",
      "نقطة التعادل المالي",
    ],
    stats: "يوفر في المتوسط ١٢٠ ألف د.إ سنوياً",
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    title: "حاسبة الرهن العقاري المتقدمة",
    description:
      "احسب الأقساط الشهرية وإجمالي الفوائد وتفاصيل السداد بسهولة وقارن بين مختلف البنوك ومنتجات الرهن العقاري.",
    icon: FileText,
    link: "/ar/mortgage",
    features: [
      "مقارنة بين عدة بنوك",
      "توفير السداد المبكر",
      "تفاصيل توزيع الفائدة",
      "فحص القدرة على الشراء",
    ],
    stats: "يقارن بين أكثر من ٢٥ بنكاً في الإمارات",
    color: "from-orange-500 to-orange-600",
    bgColor: "bg-orange-50",
    iconColor: "text-orange-600",
  },
];

const features = [
  {
    icon: Shield,
    title: "دقة مصرفية معتمدة",
    description: "جميع الحسابات موثقة ومطابقة لمعايير البنوك في الإمارات",
  },
  {
    icon: Zap,
    title: "نتائج فورية ولحظية",
    description: "احصل على تحليلات وتوقعات استثمارية شاملة في ثوانٍ معدودة",
  },
  {
    icon: Users,
    title: "مجربة من كبار المستثمرين",
    description: "موثوقة من أكثر من ٥٠,٠٠٠ مستثمر لاتخاذ قراراتهم الاستثمارية",
  },
  {
    icon: Target,
    title: "بيانات السوق المباشرة",
    description: "تكامل مباشر مع أحدث مؤشرات وبيانات سوق العقارات في دبي",
  },
];

const testimonials = [
  {
    name: "أحمد المكتوم",
    role: "مستثمر عقاري",
    content:
      "ساعدتني هذه الأدوات في تحديد فرصة استثمارية بعائد أفضل بنسبة ٢٣٪ كنت سأفوتها بدون هذه الحسابات الدقيقة.",
    rating: 5,
  },
  {
    name: "سارة جونسون",
    role: "مستشارة عقارية",
    content:
      "عملاؤنا يفضلون التوقعات البيانية الواضحة، فهي تبسط المفاهيم المالية المعقدة وتسهل اتخاذ القرار.",
    rating: 5,
  },
  {
    name: "راج باتيل",
    role: "مدير محافظ استثمارية",
    content:
      "مُحسِّن خطط السداد وفر على فريقي أكثر من ٤٠ ساعة عمل شهرياً من الحسابات اليدوية المعقدة.",
    rating: 5,
  },
];

export default function InvestorToolsCards() {
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "الرئيسية", href: "/ar" },
    { label: "الإمارات", href: "/ar/uae" },
    { label: "أدوات العقارات", href: "/ar/tools" },
  ];

  return (
    <div className="space-y-20">
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="property-tools-breadcrumb-schema"
        schemaUrl={`${process.env.NEXT_PUBLIC_AR_BASE_URL || ""}/tools`}
      />
      {/* Main Tools Section */}
      <section className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            موثوق من أكثر من ٥٠,٠٠٠ مستثمر
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            أدوات المستثمر الذكي
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            حاسبات وتحليلات احترافية يستخدمها آلاف المستثمرين لاتخاذ قرارات عقارية قائمة على البيانات الدقيقة
          </p>

          {/* Stats Bar */}
          <div className="mt-8 flex flex-wrap justify-center gap-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">+٥٠ ألف</div>
              <div className="text-gray-600">مستخدم شهرياً</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">+١٥ مليار د.إ</div>
              <div className="text-gray-600">قيمة العقارات المحللة</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">٩٥٪</div>
              <div className="text-gray-600">معدل الدقة</div>
            </div>
          </div>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {investorTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.title}
                href={tool.link}
                className="group block rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden"
              >
                <div className="relative h-2 bg-gradient-to-r via-gray-200 to-gray-200">
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${tool.color}`}
                  />
                </div>

                <div className="p-6 flex flex-col h-full">
                  {/* Icon with colored background */}
                  <div
                    className={`w-16 h-16 flex items-center justify-center rounded-2xl ${tool.bgColor} group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className={`w-8 h-8 ${tool.iconColor}`} />
                  </div>

                  {/* Title */}
                  <h3 className="mt-6 text-xl font-bold text-gray-900 group-hover:text-gray-800 transition-colors line-clamp-2">
                    {tool.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-3 text-gray-600 leading-relaxed flex-1 text-sm">
                    {tool.description}
                  </p>

                  {/* Features List */}
                  <div className="mt-4 space-y-2">
                    {tool.features.map((feature, index) => (
                      <div
                        key={index}
                        className="flex items-center text-sm text-gray-500"
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${tool.bgColor} ml-2`}
                        />
                        {feature}
                      </div>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="text-xs font-medium text-gray-500">
                      {tool.stats}
                    </div>
                  </div>

                  {/* Explore Link */}
                  <div className="mt-6 flex items-center justify-between">
                    <div
                      className={`text-sm font-semibold bg-gradient-to-r ${tool.color} bg-clip-text text-transparent`}
                    >
                      استكشف الأداة
                    </div>
                    <div
                      className={`p-2 rounded-lg ${tool.bgColor} group-hover:scale-110 transition-transform`}
                    >
                      <ArrowUpRight className={`w-4 h-4 ${tool.iconColor}`} />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              لماذا يختار المحترفون أدواتنا
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              مصممة بدقة متناهية لتلائم سيناريوهات الاستثمار العقاري الواقعية في دبي
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h4>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            ماذا يقول المستثمرون
          </h3>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            آراء وتجارب المستثمرين الذين حققوا نجاحات باستخدام أدواتنا
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200"
            >
              <div className="flex items-center gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>
              <p className="text-gray-600 mb-4 italic">
                &#34;{testimonial.content} &#34;
              </p>
              <div>
                <div className="font-semibold text-gray-900">
                  {testimonial.name}
                </div>
                <div className="text-sm text-gray-500">{testimonial.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl mx-4 sm:mx-6 lg:mx-8">
        <div className="max-w-4xl mx-auto text-center py-16 px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-white mb-4">
            هل أنت مستعد لاتخاذ قرارات استثمارية أكثر ذكاءً؟
          </h3>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
            انضم إلى آلاف المستثمرين الذين يستخدمون أدواتنا لتعظيم عوائدهم وتقليل المخاطر.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/ar/uae/contact"
              className="inline-flex items-center justify-center px-8 py-3 text-base font-medium text-blue-600 bg-white rounded-2xl hover:bg-gray-50 transition-colors shadow-lg"
            >
              تواصل معنا
              <ChevronLeft className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </div>
      </section>
      <div className="h-16"></div>
    </div>
  );
}
