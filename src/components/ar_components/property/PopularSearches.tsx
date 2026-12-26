import Link from "next/link";
import { getPopularPropertySearches } from "@/utils/popularPropertySearches";

export default async function PopularSearches() {
  const searches = await getPopularPropertySearches("ar");

  return (
    <div className="py-14">
      <h2
        className="text-[28px] leading-[36px] font-bold md:text-[40px] md:leading-[48px] 
                        md:text-right text-center pb-7"
      >
        البحث الشائع
      </h2>
      <div className="flex flex-wrap gap-3 justify-center  md:justify-normal">
        {searches.map((item, idx) => (
          <Link
            key={idx}
            href={item.href}
            className="text-sm text-secondary bg-blue-100 hover:bg-blue-200 py-2 px-3 rounded-md transition"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
