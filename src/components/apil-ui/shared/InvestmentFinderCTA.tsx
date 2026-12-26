import Link from "next/link";
import { ArrowRight, BarChart3, Compass, TrendingUp } from "lucide-react";

interface InvestmentFinderCTAProps {
  locationName?: string;
  className?: string;
  title?: string;
  description?: string;
}

const highlights = [
  {
    label: "High ROI options",
    Icon: TrendingUp,
  },
  {
    label: "Best-fit projects",
    Icon: Compass,
  },
  {
    label: "Market-backed picks",
    Icon: BarChart3,
  },
];

export default function InvestmentFinderCTA({
  locationName,
  className = "",
  title,
  description,
}: InvestmentFinderCTAProps) {
  const heading =
    title ||
    (locationName
      ? `Find investment-ready projects in ${locationName}`
      : "Find your best property investment faster");
  const body =
    description ||
    "Use APIL Investment Finder to compare projects by budget, goal, payment plan and location, then shortlist options that match your strategy.";

  return (
    <section className={`custom-container px-4 py-8 md:py-10 ${className}`}>
      <div className="relative overflow-hidden rounded-[18px] border border-primary/25 bg-secondary px-5 py-6 shadow-[0px_18px_42px_rgba(17,53,100,0.14)] md:px-8 md:py-8">
        <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(17,53,100,0.98)_0%,rgba(17,53,100,0.94)_58%,rgba(194,163,73,0.38)_100%)]" />
        <div className="absolute inset-y-0 right-0 hidden w-[42%] bg-[url('/assets/images/ai-bg.webp')] bg-cover bg-center opacity-20 md:block" />
        <div className="absolute inset-y-0 right-0 hidden w-[42%] bg-gradient-to-l from-transparent to-secondary md:block" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-[760px]">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary md:text-sm">
              Investment Finder
            </p>
            <h2 className="max-w-[920px] text-[28px] font-semibold leading-[36px] text-white md:text-[42px] md:leading-[50px]">
              {heading}
            </h2>
            <p className="mt-3 max-w-[760px] text-[15px] font-normal leading-[25px] text-[#eef4fb] md:text-[17px] md:leading-[29px]">
              {body}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {highlights.map(({ label, Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-[#f7fafc] md:text-sm"
                >
                  <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex w-full sm:w-auto">
            <Link
              href="/best-project"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-primary px-6 text-sm font-semibold text-white transition hover:bg-white hover:text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 sm:w-auto md:h-14 md:px-8 md:text-base"
            >
              Open Investment Finder
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
