"use client";

import { useState } from "react";
import Image from "next/image";

interface PropertyVideoProps {
  video_id: string;
  title?: string;
  subtitle?: string;
  image?: string;
}

export default function PropertyVideo({
  video_id,
  title = "",
  subtitle = "",
  image = "",
}: PropertyVideoProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const img = `${process.env.NEXT_PUBLIC_IMG_URL}/${image}`;

  return (
    <div className="relative w-full">
      {/* YouTube Embed */}
      <div className="w-full h-[200px] sm:h-[350px] md:h-[500px] bg-black rounded-[20px] md:rounded-[30px] overflow-hidden relative">
        {!isPlaying ? (
          <Image
            src={img ? img : "/images/property/property-video.jpg"}
            alt="صورة مصغرة للفيديو"
            width={1228}
            height={600}
            className="w-full h-full object-cover cursor-pointer rounded-[20px] md:rounded-[30px]"
            onClick={() => setIsPlaying(true)}
          />
        ) : (
          <iframe
            className="w-full h-full rounded-[20px] md:rounded-[30px]"
            src={`https://www.youtube.com/embed/${video_id}?autoplay=1`}
            title="فيديو يوتيوب"
            frameBorder="0"
            allow="autoplay; encrypted-media"
            allowFullScreen
          ></iframe>
        )}
      </div>

      {/* Play Button */}
      {!isPlaying && (
        <button
          onClick={() => setIsPlaying(true)}
          className="absolute md:bottom-10 md:right-10 bottom-1/2 right-1/2 transform translate-x-1/2 translate-y-1/2 md:transform-none w-10 sm:w-12 md:w-16 h-10 sm:h-12 md:h-16 bg-primary text-white rounded-full flex items-center justify-center shadow-lg"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="80"
            height="80"
            viewBox="0 0 80 80"
          >
            <path
              id="Play_Button"
              data-name="Play Button"
              d="M40,0A40,40,0,1,0,80,40,39.93,39.93,0,0,0,40,0ZM57.756,41.854,31.122,57.463A2.146,2.146,0,0,1,27.9,55.61V24.488h-.1a2.173,2.173,0,0,1,1.073-1.854,2.3,2.3,0,0,1,2.244,0L57.756,38.146A2.21,2.21,0,0,1,58.829,40,2.173,2.173,0,0,1,57.756,41.854Z"
              fill="#fff"
            />
          </svg>
        </button>
      )}

      {/* Video Title */}
      {!isPlaying && (title || subtitle) && (
        <div className="absolute bottom-4 sm:bottom-8 md:bottom-10 left-4 sm:left-8 md:left-10 text-white bg-black/70 md:bg-transparent px-4 py-2 sm:px-6 sm:py-3 md:px-8 md:py-4 rounded-[20px] md:rounded-[30px]">
          {title && (
            <h3 className="text-sm sm:text-lg md:text-xl font-semibold leading-tight">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-xs sm:text-sm md:text-base">{subtitle}</p>
          )}
        </div>
      )}
    </div>
  );
}
