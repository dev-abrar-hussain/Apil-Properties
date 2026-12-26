import type { Metadata } from "next";
import ROISimulatorClient from "./ROISimulatorClient";
import ROICalculatorSchemas from "@/components/apil-ui/structured-data/ROICalculatorSchemas";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";

export const metadata: Metadata = {
  title: "UAE Real Estate ROI Calculator | APIL Properties",
  description:
    "Calculate property ROI, rental yield, cash flow, cap rate and cash-on-cash returns with APIL Properties' UAE real estate investment calculator.",
  keywords:
    "real estate ROI calculator UAE, UAE property ROI calculator, Dubai property ROI calculator, rental yield calculator UAE, property investment calculator UAE, property cash flow calculator",
  alternates: {
    canonical: buildCanonicalUrl("/tools/roi"),
    languages: buildLanguageAlternates("/tools/roi"),
  },
};

export default function ROICalculatorPage() {
  return (
    <>
      <ROICalculatorSchemas />
      <ROISimulatorClient />
    </>
  );
}
