import Link from 'next/link';
import { getPopularPropertySearches } from "@/utils/popularPropertySearches";

export default async function PopularSearches() {
  const popularSearches = await getPopularPropertySearches("en");
  return (
    <div className="py-14">
      <h2 className="text-[28px] leading-[36px] font-bold md:text-[40px] md:leading-[48px] md:text-left text-center pb-7">
        Popular Searches
      </h2>
      <div className="flex flex-wrap gap-3 justify-center md:justify-normal">
        {popularSearches.map(({ href, label }, idx) => (
          <Link
            key={idx}
            href={href}
            className="text-sm text-secondary bg-blue-100 hover:bg-blue-200 py-2 px-3 rounded-md transition"
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
