import DubaiPriceTracker from '@/components/priceTracker/DubaiPriceTracker';
import type { Metadata } from "next";
export async function generateMetadata(): Promise<Metadata> {

  return {
    title: "Dubai Price Tracker - Track Property Prices in Dubai",
    description: "Stay updated with the latest property prices in Dubai using our Dubai Price Tracker. Monitor market trends and make informed investment decisions.",
    keywords: "Dubai Price Tracker, Property Prices Dubai, Real Estate Dubai, Dubai Market Trends",
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/price-tracker`,
      languages: {
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/price-tracker`,
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/price-tracker`,
        'x-default': `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/price-tracker`,
      },
    }
  }
}


export default function PriceTracker() {
  return (
    <main className="min-h-screen flex justify-center items-center ">
      
        <DubaiPriceTracker />
      
    </main>
  );
}
