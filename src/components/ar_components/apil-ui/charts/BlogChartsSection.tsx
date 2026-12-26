import ChartsSection, {
  type ChartsSectionProps,
} from "@/components/charts/ChartsSection";

type ArabicBlogChartsSectionProps = Omit<ChartsSectionProps, "locale"> & {
  locale?: string;
};

/**
 * Keep the Arabic import path compatible while using the shared renderer.
 * The shared section suppresses repeated chart headings/descriptions, rejects
 * duplicate chart payloads, and keeps the SSR table plus Dataset JSON-LD.
 */
export default function BlogChartsSection({
  locale = "ar-AE-u-nu-arab",
  ...props
}: ArabicBlogChartsSectionProps) {
  return <ChartsSection {...props} locale={locale} />;
}
