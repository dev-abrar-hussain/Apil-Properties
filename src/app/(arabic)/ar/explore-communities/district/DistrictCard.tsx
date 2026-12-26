import Link from "next/link";
import t from "@/utils/translate";

interface DistrictProps {
  title: string;
  image: string;
  arealink?: string;
}

export default function DistrictCard({
  title,
  image,
  arealink = "#",
}: DistrictProps) {
  const baseurl = "https://d2vz8s9a2x55ru.cloudfront.net/";
  return (
    <div
      className="relative bg-cover bg-center h-[190px] w-full rounded-2xl flex-col content-end overflow-hidden"
      style={{
        backgroundImage: `url(${baseurl}${image || "/assets/images/default.png"})`,
      }}
    >
      {/* Gradient overlay */}
      <div className="absolute bottom-0 left-0 w-full bg-gradient-to-b from-transparent to-black p-4 rounded-b-2xl h-full z-10"></div>

      {/* Content */}
      <div className="absolute bottom-0 left-0 flex p-5 justify-center flex-col items-center gap-4 z-20 w-full">
        {/* Title */}
        <div>
          <Link href={arealink}>
            <h3 className="text-[22px] leading-[26px] font-bold text-white">
              {title || t("explore_communities_district.loading")}
            </h3>
          </Link>
        </div>
        {/* Example Action Button (if needed in future) */}
        {/* <button className="py-2 px-4 bg-primary rounded-md text-white text-sm">
          {t("explore_communities_district.view_district_button")}
        </button> */}
      </div>
    </div>
  );
}
