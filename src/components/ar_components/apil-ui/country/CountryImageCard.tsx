import Image from "next/image";
import Link from "next/link";
import type { CountryImageCard as CountryImageCardData } from "@/data/ar/countries";
import { decodeHtmlEntities } from "@/utils/htmlEntities";
import { prefixArabicPath } from "@/utils/arabicRoutes";

interface CountryImageCardProps {
  item: CountryImageCardData;
  imageHeight?: string;
}

export default function CountryImageCard({
  item,
  imageHeight = "h-[150px]",
}: CountryImageCardProps) {
  const title = decodeHtmlEntities(item.title);
  const meta = decodeHtmlEntities(item.meta);
  const imageAlt = decodeHtmlEntities(item.imageAlt);

  return (
    <Link
      href={prefixArabicPath(item.href)}
      className="group block overflow-hidden rounded-[14px] border border-[#DFDFDF] bg-white shadow-[0px_6px_10px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_10px_24px_#0000001A]"
    >
      <div className={`relative ${imageHeight} overflow-hidden bg-[#EEF2F6]`}>
        <Image
          src={item.image}
          alt={imageAlt}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="text-[17px] font-bold leading-[23px] text-black group-hover:text-primary">
          {title}
        </h3>
        {meta ? (
          <p className="mt-1 text-[13px] font-semibold leading-[20px] text-text/80">
            {meta}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
