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
  ChevronRight,
} from "lucide-react";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";

export const metadata: Metadata = {
  title: "UAE Real Estate Investment Tools | APIL Properties",
  description:
    "Explore APIL Properties' UAE real estate tools for ROI, cash flow, mortgage, rent vs buy, payment plans and smarter property investment decisions.",
  keywords:
    "real estate investment tools UAE, UAE property investment calculator, real estate calculators UAE, property investment tools, Dubai property calculator, UAE ROI calculator",
  alternates: {
    canonical: buildCanonicalUrl("/tools"),
    languages: buildLanguageAlternates("/tools"),
  },
};

const investorTools = [
  {
    title: "ROI & Cash-Flow Simulator",
    description:
      "Instantly estimate cash-flow, cap rate, CoC, and IRR for any listing. Get detailed 25-year projections with customizable parameters.",
    icon: DollarSign,
    link: "/tools/roi",
    features: [
      "25-year projections",
      "Cap rate analysis",
      "IRR calculations",
      "Custom scenarios",
    ],
    stats: "Used by 15K+ investors",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Payment-Plan Optimizer",
    description:
      "Visualize and adjust off-plan payment schedules for better ROI. Compare different payment structures and their impact on returns.",
    icon: Calendar,
    link: "#",
    features: [
      "Multiple plan types",
      "ROI comparison",
      "Handover tracking",
      "Installment planning",
    ],
    stats: "Optimizes 85% of off-plan deals",
    color: "from-green-500 to-green-600",
    bgColor: "bg-green-50",
    iconColor: "text-green-600",
  },
  {
    title: "Rent vs Buy Analyzer",
    description:
      "Compare rent vs mortgage outcomes to make confident decisions. Includes hidden costs, opportunity costs, and long-term wealth building.",
    icon: Home,
    link: "#",
    features: [
      "5-year comparison",
      "Hidden cost analysis",
      "Opportunity cost",
      "Break-even point",
    ],
    stats: "Saves avg. 120K AED annually",
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    title: "Mortgage Calculator Pro",
    description:
      "Calculate monthly EMIs, total interest, and payoff details easily. Compare different banks and mortgage products in real-time.",
    icon: FileText,
    link: "/mortgage",
    features: [
      "Multi-bank comparison",
      "Early payoff savings",
      "Interest breakdown",
      "Affordability check",
    ],
    stats: "Compares 25+ UAE banks",
    color: "from-orange-500 to-orange-600",
    bgColor: "bg-orange-50",
    iconColor: "text-orange-600",
  },
];

const features = [
  {
    icon: Shield,
    title: "Bank-Grade Accuracy",
    description: "All calculations verified by financial experts and UAE banks",
  },
  {
    icon: Zap,
    title: "Instant Results",
    description: "Get detailed analysis and projections in under 30 seconds",
  },
  {
    icon: Users,
    title: "Investor Proven",
    description: "Trusted by 50,000+ investors for critical decision making",
  },
  {
    icon: Target,
    title: "Market Data Integrated",
    description: "Live UAE real estate market data integrated into all tools",
  },
];

const testimonials = [
  {
    name: "Ahmed Al Maktoum",
    role: "Property Investor",
    content:
      "These tools helped me identify a 23% better ROI opportunity that I would have missed otherwise.",
    rating: 5,
  },
  {
    name: "Sarah Johnson",
    role: "Real Estate Advisor",
    content:
      "My clients love the visual projections. It makes complex financial concepts easy to understand.",
    rating: 5,
  },
  {
    name: "Raj Patel",
    role: "Portfolio Manager",
    content:
      "The payment-plan optimizer saved my team 40+ hours of manual calculations each month.",
    rating: 5,
  },
];

export default function InvestorToolsCards() {
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "UAE", href: "/uae" },
    { label: "Property Tools", href: "/tools" },
  ];

  return (
    <div className="space-y-20">
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="property-tools-breadcrumb-schema"
        schemaUrl={`${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL || ""}/tools`}
      />
      {/* Main Tools Section */}
      <section className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            Trusted by 50,000+ Investors
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Smart Investor Tools
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Professional-grade calculators and analyzers used by thousands of
            investors to make data-driven real estate decisions
          </p>

          {/* Stats Bar */}
          <div className="mt-8 flex flex-wrap justify-center gap-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">50K+</div>
              <div className="text-gray-600">Monthly Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">AED 15B+</div>
              <div className="text-gray-600">Property Value Analyzed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">95%</div>
              <div className="text-gray-600">Accuracy Rate</div>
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
                          className={`w-1.5 h-1.5 rounded-full ${tool.bgColor} mr-2`}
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
                      Explore Tool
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
              Why Professionals Choose Our Tools
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Built with precision and designed for real-world real estate
              investment scenarios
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
            Trusted by Investors
          </h3>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            See what our community of successful investors has to say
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
            Ready to Make Smarter Investment Decisions?
          </h3>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of investors who are already using our tools to
            maximize their returns and minimize risks.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/uae/contact"
              className="inline-flex items-center justify-center px-8 py-3 text-base font-medium text-blue-600 bg-white rounded-2xl hover:bg-gray-50 transition-colors shadow-lg"
            >
              Contact Us
              <ChevronRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </div>
      </section>
      <div className="h-16"></div>
    </div>
  );
}
