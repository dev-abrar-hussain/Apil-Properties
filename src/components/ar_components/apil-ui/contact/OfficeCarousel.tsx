"use client";

import React, { useState } from "react";
import Image from "@/ar_components/ui/ImageComponent";
import t from "@/utils/translate";

interface ImageData {
  image: string;
  alt_text: string;
}

interface CarouselProps {
  images: ImageData[];
}

const Carousel: React.FC<CarouselProps> = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToNext = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex + 1 < images.length ? prevIndex + 1 : prevIndex,
    );
  };

  const goToPrev = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex - 1 >= 0 ? prevIndex - 1 : prevIndex,
    );
  };

  return (
    <div className="relative py-10 md:py-20">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold mb-4">{t("contact.office_images_label")}</h2>
        <div className="w-[30%] flex gap-5 justify-end items-center pb-2">
        <button onClick={goToNext}>
            <svg
              className="rtl-directional-icon"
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
          <button onClick={goToPrev}>
            <svg
              className="rtl-directional-icon"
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
          
        </div>
      </div>
      <div
        className="relative flex items-center overflow-hidden"
        style={{ height: "500px", width: "100%" }}
      >
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{
            transform: `translateX(-${currentIndex * 71}%)`,
            gap: "20px",
            width: `calc(171% * ${images.length})`,
          }}
        >
          {images.map((img, index) => (
            <div
              key={index}
              className="flex-shrink-0  w-full md:w-[71%] h-[500px] justify-between"
            >
              <Image
                src={img.image}
                alt={img.alt_text}
                width={850}
                height={500}
                className="h-full w-full object-cover rounded-[30px]"
              />
            </div>
          ))}
        </div>
      </div>
      <style jsx>{`
        @media (max-width: 768px) {
          .relative {
            overflow-x: scroll;
            -webkit-overflow-scrolling: touch;
          }
          .transition-transform {
            transition: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Carousel;
