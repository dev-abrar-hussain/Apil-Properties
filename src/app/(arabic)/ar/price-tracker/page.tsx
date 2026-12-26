import DubaiPriceTracker from '@/components/priceTracker/DubaiPriceTracker';
import type { Metadata } from "next";
export async function generateMetadata(): Promise<Metadata> {

  return {
    title: "متتبع أسعار عقارات دبي | APIL Properties",
    description: "تابع أحدث أسعار العقارات واتجاهات السوق في دبي لاتخاذ قرارات استثمارية مدروسة.",
    keywords: "متتبع أسعار دبي، أسعار العقارات في دبي، سوق دبي العقاري، اتجاهات العقارات",
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/price-tracker`,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/price-tracker`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/price-tracker`,
        'x-default': `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/price-tracker`,
      },
    }
  }
}


export default function PriceTracker() {
  return (
    <main className="min-h-screen flex justify-center items-center ">
      
        <DubaiPriceTracker locale="ar" />
      
    </main>
  );
}
