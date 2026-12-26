import type { Metadata } from "next";
import { ChartRenderer, type ChartApiResponse } from "@/components/charts";

export const metadata: Metadata = {
  title: "Chart Preview | APIL Properties",
  description: "Temporary preview page for APIL chart components.",
  robots: "noindex, nofollow",
};

const investmentTiersChart: ChartApiResponse = {
  id: 18,
  chart_master_name: "Greece-Golden-Visa-Investment-Tiers",
  slug: "greece-golden-visa-investment-tiers",
  chart_type: "bar",
  data: {
    rows: [
      { name: "EUR 250K Tier", series1: "250000" },
      { name: "EUR 400K Tier", series1784543887133: "400000" },
      { name: "EUR 800K Tier", series1784543947840: "800000" },
    ],
    series: [
      { id: "series1", name: "EUR 250K", color: "#2563eb" },
      { id: "series1784543887133", name: "EUR 400K", color: "#f59e0b" },
      { id: "series1784543947840", name: "EUR 800K", color: "#dc2626" },
    ],
  },
};

const marketTrendChart: ChartApiResponse = {
  id: "market-trend",
  chart_master_name: "Dubai-Price-And-Rent-Trends",
  slug: "dubai-price-and-rent-trends",
  chart_type: "line",
  data: {
    rows: [
      { name: "Jan", price: "1120", rent: "74" },
      { name: "Feb", price: "1160", rent: "76" },
      { name: "Mar", price: "1210", rent: "78" },
      { name: "Apr", price: "1195", rent: "79" },
      { name: "May", price: "1260", rent: "82" },
      { name: "Jun", price: "1310", rent: "85" },
      { name: "Jul", price: "1365", rent: "88" },
    ],
    series: [
      { id: "price", name: "Avg price per sqft", color: "#2563eb" },
      { id: "rent", name: "Avg rent index", color: "#16a34a" },
    ],
  },
};

const demandShareChart: ChartApiResponse = {
  id: "demand-share",
  chart_master_name: "Buyer-Demand-By-Property-Type",
  slug: "buyer-demand-by-property-type",
  chart_type: "pie",
  data: {
    rows: [
      { name: "Apartments", demand: "48" },
      { name: "Villas", demand: "27" },
      { name: "Townhouses", demand: "16" },
      { name: "Penthouses", demand: "9" },
    ],
    series: [{ id: "demand", name: "Demand share", color: "#2563eb" }],
  },
};

const lifestyleRadarChart: ChartApiResponse = {
  id: "lifestyle-radar",
  chart_master_name: "Community-Lifestyle-Score",
  slug: "community-lifestyle-score",
  chart_type: "radar",
  data: {
    rows: [
      { name: "Connectivity", downtown: "92", marina: "86" },
      { name: "Schools", downtown: "78", marina: "72" },
      { name: "Dining", downtown: "95", marina: "88" },
      { name: "Waterfront", downtown: "64", marina: "96" },
      { name: "ROI", downtown: "82", marina: "79" },
      { name: "Luxury", downtown: "90", marina: "84" },
    ],
    series: [
      { id: "downtown", name: "Downtown Dubai", color: "#2563eb" },
      { id: "marina", name: "Dubai Marina", color: "#f59e0b" },
    ],
  },
};

const scatterChart: ChartApiResponse = {
  id: "scatter-yield-price",
  chart_master_name: "Price-Vs-Rental-Yield",
  slug: "price-vs-rental-yield",
  chart_type: "scatter",
  data: {
    rows: [
      { name: "Dubai Marina", price: "1850", yield: "6.4" },
      { name: "Downtown Dubai", price: "2450", yield: "5.2" },
      { name: "JVC", price: "1180", yield: "7.1" },
      { name: "Business Bay", price: "1720", yield: "6.0" },
      { name: "Dubai Hills", price: "2050", yield: "5.7" },
      { name: "Palm Jumeirah", price: "3200", yield: "4.8" },
    ],
    series: [
      { id: "price", name: "Price per sqft", color: "#4b5563" },
      { id: "yield", name: "Rental yield", color: "#0891b2" },
    ],
  },
};

const composedChart: ChartApiResponse = {
  id: "composed-transactions",
  chart_master_name: "Monthly-Transactions-And-Price-Growth",
  slug: "monthly-transactions-and-price-growth",
  chart_type: "composed",
  data: {
    rows: [
      { name: "Jan", transactions: "920", growth: "2.1", enquiries: "540" },
      { name: "Feb", transactions: "980", growth: "2.7", enquiries: "610" },
      { name: "Mar", transactions: "1100", growth: "3.4", enquiries: "690" },
      { name: "Apr", transactions: "1040", growth: "2.9", enquiries: "650" },
      { name: "May", transactions: "1210", growth: "4.2", enquiries: "760" },
      { name: "Jun", transactions: "1280", growth: "4.8", enquiries: "820" },
    ],
    series: [
      { id: "transactions", name: "Transactions", color: "#2563eb" },
      { id: "growth", name: "Price growth", color: "#dc2626" },
      { id: "enquiries", name: "Buyer enquiries", color: "#16a34a" },
    ],
  },
};

const processFlowChart: ChartApiResponse = {
  id: "golden-visa-flow",
  chart_master_name: "Golden Visa Application Flow",
  slug: "golden-visa-application-flow",
  chart_type: "flow",
  data: {
    nodes: [
      { id: "start", type: "start", data: { name: "Start application" } },
      {
        id: "documents",
        data: {
          name: "Prepare documents",
          description: "Identity, funds and property records",
        },
      },
      { id: "review", type: "decision", data: { name: "Documents complete?" } },
      { id: "submit", data: { name: "Submit application" } },
      { id: "permit", type: "end", data: { name: "Residence permit issued" } },
    ],
    edges: [
      { id: "start-documents", source: "start", target: "documents" },
      { id: "documents-review", source: "documents", target: "review" },
      { id: "review-submit", source: "review", target: "submit", label: "Yes" },
      { id: "submit-permit", source: "submit", target: "permit" },
    ],
  },
};

const previewSections = [
  {
    name: "Flow Chart",
    component: (
      <ChartRenderer
        chart={processFlowChart}
        description="Interactive process flow with decisions, directed connections, zoom controls and crawler-readable step data."
      />
    ),
  },
  {
    name: "Bar Chart",
    component: (
      <ChartRenderer
        chart={investmentTiersChart}
        valuePrefix="EUR "
        yAxisLabel="Investment amount"
        description="Golden Visa investment tiers displayed from the same API shape you shared."
      />
    ),
  },
  {
    name: "Line Chart",
    component: (
      <ChartRenderer
        chart={marketTrendChart}
        yAxisLabel="Market value"
        description="Monthly movement shown as professional line series."
      />
    ),
  },
  {
    name: "Area Chart",
    component: (
      <ChartRenderer
        chart={{
          ...marketTrendChart,
          id: "area-market-trend",
          slug: "area-dubai-price-and-rent-trends",
          chart_type: "area",
        }}
        yAxisLabel="Market value"
        description="Area chart for trend-heavy sections where visual volume matters."
      />
    ),
  },
  {
    name: "Pie Chart",
    component: (
      <ChartRenderer
        chart={demandShareChart}
        valueSuffix="%"
        description="Share-style chart for demand, allocation, or category split data."
      />
    ),
  },
  {
    name: "Radar Chart",
    component: (
      <ChartRenderer
        chart={lifestyleRadarChart}
        description="Multi-factor community comparison across lifestyle and investment signals."
      />
    ),
  },
  {
    name: "Scatter Chart",
    component: (
      <ChartRenderer
        chart={scatterChart}
        xAxisLabel="Price per sqft"
        yAxisLabel="Rental yield"
        valueSuffix="%"
        description="Scatter view for relationship-style data such as price versus yield."
      />
    ),
  },
  {
    name: "Composed Chart",
    component: (
      <ChartRenderer
        chart={composedChart}
        yAxisLabel="Monthly metrics"
        description="Bars plus line overlays for pages that need volume and trend together."
      />
    ),
  },
];

export default function ChartPreviewPage() {
  return (
    <main className="min-h-screen bg-[#f3f4f6] px-4 py-10 text-[#111827] md:px-8 md:py-14">
      <section className="mx-auto min-w-0 max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.08em] text-[#2563eb]">
            Temporary Preview
          </p>
          <h1 className="mt-2 text-[32px] font-bold leading-[40px] md:text-[44px] md:leading-[52px]">
            APIL Reusable Chart Components
          </h1>
          <p className="mt-3 max-w-3xl text-[16px] leading-7 text-[#4b5563]">
            Eight SEO-friendly charts rendered from reusable components. Each
            chart includes a clean SVG, readable data table, and Dataset
            JSON-LD.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-8">
          {previewSections.map((section) => (
            <section key={section.name} className="min-w-0 space-y-3">
              <h2 className="text-[22px] font-bold leading-8 text-[#111827]">
                {section.name}
              </h2>
              {section.component}
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
