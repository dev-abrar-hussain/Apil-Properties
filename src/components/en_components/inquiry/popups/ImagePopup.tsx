"use client";
import { useState, useEffect } from "react";
// import Image from "next/image";
import Link from "next/link";
import { Fetch } from "@/utils/fetch";
import ImageComponent from "@/en_components/ui/ImageComponent";


interface PromotionData {
  id: number;
  promotion_name: string;
  slug: string;
  image: string | null;
  img_alt: string;
}

export default function NakheelPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [promotionData, setPromotionData] = useState<PromotionData | null>(null);

  const fetchPromotionData = async () => {
    try {
      const res = await Fetch<{ data: PromotionData }>("promotion-popups/all");
      if (res?.data) {
        setPromotionData(res.data);
      }
    } catch (err) {
      console.error("Error fetching promotion popup:", err);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 10000);
    fetchPromotionData();
    return () => clearTimeout(timer);
  }, []);

  const closePopup = () => setIsOpen(false);

  const rawPath = promotionData?.image?.replace(/\\/g, "").trim() || "";
  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL || "";
  const imageUrl = rawPath && baseUrl ? `${baseUrl}/${rawPath}` : null;

  // console.log("image url is :", rawPath);

  if (!isOpen || !imageUrl) return null; 

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-70 p-4">
      <div className="relative animate-fadeIn">
        <button
          onClick={closePopup}
          className="absolute -top-4 -right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-white text-gray-800 shadow-lg hover:bg-primary hover:text-white transition-all duration-300 transform hover:scale-110"
          aria-label="Close popup"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <Link href="https://wa.me/+971585112282" target="_blank" rel="noopener noreferrer">
          <div className="relative rounded-lg overflow-hidden shadow-2xl">
            <ImageComponent
              src={rawPath}
              alt={promotionData?.img_alt || "Promotion Image"}
              width={550}
              height={550}
              className="w-full h-full md:w-[550px] md:h-[550px] object-cover rounded-sm"
              // priority
              // unoptimized 
              onError={(e) => {
                console.error("Popup image failed to load", imageUrl, e);
              }}
            />

          </div>
        </Link>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
