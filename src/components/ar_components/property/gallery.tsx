"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { toArabicDigits } from "@/utils/arabicFormat";
import BookLiveRequestForm from "../inquiry/BookLiveRequestForm";
import {
  isSinglePropertyCount,
  isStudioBedroom,
} from "@/utils/propertyPurpose";

interface ImageData {
  id: number;
  url: string;
}

interface PropertyGalleryProps {
  images: { id: number; url: string }[];
  property_type: string;
  bedroom: number | string | null;
  virtual_tour: string;
  property_id: number;
  property_name: string;
  isCommercial: boolean;
}

export default function PropertyGallery({
  images: propImages,
  property_type,
  bedroom,
  virtual_tour,
  property_id,
  property_name,
  isCommercial,
}: PropertyGalleryProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);

  const isStudio = !isCommercial && isStudioBedroom(bedroom);

  const images = useMemo(() => {
    const cdnBaseUrl = "https://d2vz8s9a2x55ru.cloudfront.net/";
    return propImages.map((img: ImageData) => `${cdnBaseUrl}${img.url}`);
  }, [propImages]);

  const openModal = useCallback((index: number) => {
    setCurrentImage(index);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const goToNextImage = useCallback(() => {
    setCurrentImage((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const goToPreviousImage = useCallback(() => {
    setCurrentImage((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
      if (event.key === "ArrowRight") goToNextImage();
      if (event.key === "ArrowLeft") goToPreviousImage();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen, closeModal, goToNextImage, goToPreviousImage]);

  return (
    <div className="flex flex-col md:flex-row gap-4 h-auto md:h-[500px] mb-10">
      {images.length > 0 ? (
        <>
          {/* Main Image */}
          <>
            <div className="w-full md:w-[70%] h-[300px] md:h-[500px] relative">
              <Image
                src={images[0]}
                alt="الصورة الرئيسية"
                width={1200}
                height={675}
                className="w-full h-full object-cover rounded-2xl cursor-pointer"
                priority
                fetchPriority="high"
                sizes="(max-width: 768px) 100vw, 70vw"
                quality={65}
                onClick={() => openModal(0)}
              />
              <div className="absolute flex top-[18px] left-4 gap-[10px]">
                <span
                  className="px-[14px] py-[5px] bg-[#F6C461] text-xs text-white rounded-full"
                >
                  {property_type}
                </span>
                <span
                  className="px-[14px] py-[5px] bg-[#11A8FF] text-xs text-white rounded-full"
                >
                  {isCommercial
                    ? "Commercial"
                    : isStudio
                    ? "استوديو"
                    : bedroom
                    ? isSinglePropertyCount(bedroom) || bedroom == "واحد"
                      ? "غرفة نوم واحدة"
                      : `${toArabicDigits(bedroom)} غرف نوم`
                    : "عند الطلب"}
                </span>
              </div>
              {/* الأزرار السفلية */}
              <div className="absolute flex bottom-[18px] left-4 gap-1 md:gap-[10px]">
                <BookLiveRequestForm
                  property_id={property_id}
                  property_name={property_name}
                />
                {virtual_tour && (
                  <Link
                    href={virtual_tour}
                    target="_blank"
                    className="shadow-2xl px-[12px] md:px-[22px] py-[6px] md:py-3 bg-primary text-xs md:text-sm text-white rounded-md flex gap-[10px] items-center"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="19.995"
                      height="20.003"
                      viewBox="0 0 19.995 20.003"
                      className="size-4 md:w-[19.995px] md:h-[20.003px]"
                    >
                      <path
                        id="_3D_View"
                        data-name="3D View"
                        d="M14.34,20A.345.345,0,0,1,14,19.66a.341.341,0,0,1,.344-.336h4.294a.68.68,0,0,0,.683-.679V14.34A.336.336,0,0,1,19.659,14,.332.332,0,0,1,20,14.34v4.305A1.357,1.357,0,0,1,18.634,20ZM1.361,20A1.356,1.356,0,0,1,0,18.645V14.34a.341.341,0,0,1,.682,0v4.305a.682.682,0,0,0,.68.679h4.3a.338.338,0,1,1,0,.675Zm9.134-9.64c.388-.2,6.224-3.247,6.445-3.357a1.1,1.1,0,0,1,.059.35v5.641a1.21,1.21,0,0,1-.689,1.07L10.8,16.882A1.182,1.182,0,0,1,10.5,17Zm-1.3,6.523L3.7,14.063a1.2,1.2,0,0,1-.7-1.07V7.353A1.1,1.1,0,0,1,3.055,7c.225.111,6.058,3.154,6.444,3.357V17A1.3,1.3,0,0,1,9.193,16.882ZM3,6.4c.066-.052,6.228-3.221,6.228-3.221a1.68,1.68,0,0,1,1.523,0S16.926,6.36,17,6.43c-.081.037-6.651,3.383-7.017,3.571ZM0,5.663V1.358A1.359,1.359,0,0,1,1.361,0h4.3a.339.339,0,0,1,0,.679h-4.3a.68.68,0,0,0-.68.679V5.663a.341.341,0,0,1-.682,0Zm19.316,0v-4.3a.682.682,0,0,0-.683-.686H14.34A.341.341,0,0,1,14,.343.348.348,0,0,1,14.34,0h4.294A1.356,1.356,0,0,1,20,1.361v4.3A.335.335,0,0,1,19.659,6,.339.339,0,0,1,19.316,5.663Z"
                        fill="#fff"
                      />
                    </svg>
                    جولة 360
                  </Link>
                )}
              </div>
            </div>
          </>

          {/* Right Column */}
          <div className="w-full md:w-[30%] flex flex-row md:flex-col gap-4">
            {images.slice(1, 3).map((img, index) => (
              <Image
                key={index}
                src={img}
                alt={`Small Image ${index + 1}`}
                width={600}
                height={338}
                className="w-[calc(50%-8px)] md:w-full h-[150px] md:h-[calc((500px-18px)/2)] object-cover rounded-2xl cursor-pointer"
                sizes="(max-width: 768px) 50vw, 30vw"
                quality={60}
                onClick={() => openModal(index + 1)}
              />
            ))}
          </div>

          {/* Modal with Slider */}
          {isModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[2147483000]">
              {/* Close Button */}
              <button
                className="fixed top-4 right-4 text-white text-2xl z-[2147483647]"
                onClick={closeModal}
              >
                ✕
              </button>

              {/* Modal Content */}
              <div className="relative flex flex-col items-center w-full max-w-screen-xl px-4">
                {/* Main Image in Modal */}
                <div className="relative w-full h-[90vh]">
                  {images.map((img, index) => (
                    <img
                      key={`${img}-${index}`}
                      src={img}
                      alt={`Image ${index + 1}`}
                      className={`absolute inset-0 m-auto w-auto max-w-full max-h-[90vh] object-contain rounded-2xl transition-opacity duration-75 ${
                        index === currentImage
                          ? "opacity-100 z-[1]"
                          : "opacity-0 pointer-events-none"
                      }`}
                      loading="eager"
                      decoding="async"
                    />
                  ))}
                </div>

                {/* Navigation Arrows */}
                <button
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white p-2 rounded-full flex z-[2147483100]"
                  onClick={goToPreviousImage}
                >
                  <svg
                    className="rtl-directional-icon w-8 sm:w-full h-8 sm:h-full"
                    xmlns="http://www.w3.org/2000/svg"
                    width="50"
                    height="50"
                    viewBox="0 0 50 50"
                  >
                    <g
                      id="Slide_Left"
                      data-name="Slide Left"
                      transform="translate(-1199 -764)"
                    >
                      <g
                        id="Ellipse_338"
                        data-name="Ellipse 338"
                        transform="translate(1199 764)"
                        fill="#fff"
                        stroke="#ddd"
                        strokeWidth="1"
                      >
                        <circle cx="25" cy="25" r="25" stroke="none" />
                        <circle cx="25" cy="25" r="24.5" fill="none" />
                      </g>
                      <path
                        id="Path_128"
                        data-name="Path 128"
                        d="M8,0a1.069,1.069,0,0,0-.792.36L.328,7.9a1.314,1.314,0,0,0,0,1.737,1.052,1.052,0,0,0,1.585,0L8,2.966,14.087,9.64a1.052,1.052,0,0,0,1.584,0,1.313,1.313,0,0,0,0-1.737L8.792.359A1.069,1.069,0,0,0,8,0Z"
                        transform="translate(1218 797) rotate(-90)"
                        fill="#113564"
                      />
                    </g>
                  </svg>
                </button>
                <button
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white p-2 rounded-full flex z-[2147483100]"
                  onClick={goToNextImage}
                >
                  <svg
                    className="rtl-directional-icon w-8 sm:w-full h-8 sm:h-full"
                    xmlns="http://www.w3.org/2000/svg"
                    width="50"
                    height="50"
                    viewBox="0 0 50 50"
                  >
                    <g
                      id="Slide_Right"
                      data-name="Slide Right"
                      transform="translate(-1264 -764)"
                    >
                      <g
                        id="Ellipse_153"
                        data-name="Ellipse 153"
                        transform="translate(1264 764)"
                        fill="#fff"
                        stroke="#ddd"
                        strokeWidth="1"
                      >
                        <circle cx="25" cy="25" r="25" stroke="none" />
                        <circle cx="25" cy="25" r="24.5" fill="none" />
                      </g>
                      <path
                        id="Path_127"
                        data-name="Path 127"
                        d="M8,107.14a1.069,1.069,0,0,1-.792-.36L.329,99.238a1.314,1.314,0,0,1,0-1.737,1.052,1.052,0,0,1,1.585,0L8,104.175,14.088,97.5a1.052,1.052,0,0,1,1.584,0,1.313,1.313,0,0,1,0,1.737l-6.88,7.543A1.069,1.069,0,0,1,8,107.14Z"
                        transform="translate(1187.859 797.001) rotate(-90)"
                        fill="#113564"
                      />
                    </g>
                  </svg>
                </button>
              </div>

              {/* Thumbnails */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-[2147483100]">
                {images.map((img, index) => (
                  <button
                    key={index}
                    className={`w-12 h-12 rounded-full overflow-hidden border-2 ${
                      index === currentImage
                        ? "border-white"
                        : "border-transparent"
                    }`}
                    onClick={() => setCurrentImage(index)}
                  >
                    <Image
                      src={img}
                      alt={`Thumbnail ${index + 1}`}
                      width={90}
                      height={90}
                      className="w-full h-full object-cover"
                      quality={50}
                    />
                  </button>
                ))}
              </div>

              {images.length > 1 && (
                <div className="hidden" aria-hidden="true">
                  {images.map((img, index) => (
                    <img
                      key={`preload-${index}`}
                      src={img}
                      alt=""
                      className="hidden"
                      loading="eager"
                      decoding="async"
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <p>جاري تحميل الصور...</p>
      )}
    </div>
  );
}
