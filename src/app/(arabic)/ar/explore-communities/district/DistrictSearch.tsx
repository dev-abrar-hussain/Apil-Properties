"use client";

import { useState, useEffect } from "react";
// import { Fetch } from "@/utils/fetch";
import { FetchAr } from "@/utils/fetchAr";

import DistritCard from "./DistrictCard";
import Loading from "@/ar_components/page/LoadingPage";
import Link from "next/link";
import t from "@/utils/translate";

interface DistactProps {
  id: number;
  slug: string;
  name: string;
  district_image: string;
}

interface ResponseData {
  data: DistactProps[];
}

export default function DestrictSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [DestrictData, setDestrictData] = useState<DistactProps[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCommunities = async () => {
      setLoading(true);
      try {
        const response = await FetchAr<ResponseData>(
          searchQuery.trim() ? `districts?name=${searchQuery}&` : `districts?`,
        );
        setDestrictData(response.data);
      } catch (error) {
        console.error("Error fetching communities:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunities();
  }, [searchQuery]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  return (
    <>
      <div className="bg-gradient-to-t from-[#0D183C] to-[#113564] md:min-h-[300px] h-auto px-4 sm:px-[86px] flex flex-col sm:flex-row justify-between py-[50px]">
        <div className="w-full sm:w-[70%] mb-4 sm:mb-0">
          <h2 className="text-[30px] sm:text-[50px] text-white leading-[40px] sm:leading-[64px] font-bold">
            {t("explore_communities_district.hero_title")}
          </h2>
          <p className="text-white text-lg sm:text-xl">
            {t("explore_communities_district.hero_subtitle")}
          </p>
        </div>
        <div className="w-full sm:w-[30%] pt-4 sm:pt-16">
          <form className="md:float-left">
            <input
              type="search"
              value={searchQuery}
              onChange={handleSearchChange}
              className="rounded-md bg-white h-[50px] w-full sm:w-auto p-4"
              placeholder={t("explore_communities_district.search_placeholder")}
            />
          </form>
        </div>
      </div>

      <div className="px-4 md:px-[86px] md:mt-[-80px] mt-10 mb-6">
        {/* main section start */}
        {!searchQuery.trim() && (
          <div className="flex flex-col sm:flex-row gap-6">
            <div
              className="relative bg-[url('/assets/images/palmjumeirah.png')] bg-cover bg-center h-[200px] md:h-[406px] sm:w-[50%] w-full rounded-2xl flex-col content-end"
              style={{
                backgroundImage: `url(https://d2vz8s9a2x55ru.cloudfront.net/${
                  DestrictData[0]?.district_image ||
                  "https://d2vz8s9a2x55ru.cloudfront.net/images/property-dummy-img.jpeg"
                })`,
              }}
            >
              <div className="absolute bottom-0 left-0 w-full bg-gradient-to-b from-transparent to-black bg-opacity-50 rounded-b-2xl h-20 z-10"></div>
              <div className="absolute bottom-0 left-0 flex flex-wrap p-5 justify-between z-20 w-full">
                <div className=" py-5 md:py-0">
                  <Link
                    href={`/ar/explore-communities/district/${DestrictData[0]?.slug || "not"}`}
                  >
                    <h3 className="text-[20px] sm:text-[22px] leading-[24px] sm:leading-[26px] font-bold text-white">
                      {DestrictData[0]?.name ||
                        t("explore_communities_district.loading")}
                    </h3>
                    <p className="text-sm sm:text-base text-white">
                      {t("explore_communities_district.popular_district_label")}
                    </p>
                  </Link>
                </div>
              </div>
            </div>
            {/* Other communities */}
            <div className="w-full sm:w-[50%] grid grid-cols-1 sm:grid-cols-2 gap-6">
              <DistritCard
                title={DestrictData[1]?.name}
                image={
                  DestrictData[1]?.district_image ||
                  "images/property-dummy-img.jpeg"
                }
                arealink={`/ar/explore-communities/district/${DestrictData[1]?.slug}`}
              />
              <DistritCard
                title={DestrictData[2]?.name}
                image={
                  DestrictData[2]?.district_image ||
                  "images/property-dummy-img.jpeg"
                }
                arealink={`/ar/explore-communities/district/${DestrictData[2]?.slug}`}
              />
              <DistritCard
                title={DestrictData[3]?.name}
                image={
                  DestrictData[3]?.district_image ||
                  "images/property-dummy-img.jpeg"
                }
                arealink={`/ar/explore-communities/district/${DestrictData[3]?.slug}`}
              />
              <DistritCard
                title={DestrictData[4]?.name}
                image={
                  DestrictData[4]?.district_image ||
                  "images/property-dummy-img.jpeg"
                }
                arealink={`/ar/explore-communities/district/${DestrictData[4]?.slug}`}
              />
            </div>
          </div>
        )}
        {/* main section end */}

        {/* Display Communities */}
        {loading ? (
          <div className="text-center text-white">
            <Loading />
          </div>
        ) : DestrictData.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 py-10">
            {DestrictData.map((district, index) => (
              <DistritCard
                key={index}
                title={district?.name}
                image={
                  district?.district_image || "images/property-dummy-img.jpeg"
                }
                arealink={`/ar/explore-communities/district/${district?.slug}`}
              />
            ))}
          </div>
        ) : (
          <div className="col-span-full text-center text-white">
            {t("explore_communities_district.no_data_found")}
          </div>
        )}
      </div>
    </>
  );
}
