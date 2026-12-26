"use client";
import { Play } from "lucide-react";
import React, { useState } from "react";
import ImageComponent from "./ui/ImageComponent";

type VideoCardProps = {
  imageUrl: string;
  alt: string;
  videoId: string;
};

const VideoCard: React.FC<VideoCardProps> = ({
  imageUrl,
  alt,
  videoId,
  // width = "100%",
  // height = "100%",
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  return (
    <div className="relative w-full h-0 pb-[56.25%]">
      {!isPlaying ? (
        <>
          {/* Background Image */}
          <ImageComponent
            src={imageUrl}
            alt={alt || "صورة مصغرة للفيديو"}
            className="absolute top-0 left-0 w-full h-full object-cover rounded-lg"
            width={1280}
            height={500}
            loading="lazy"
            quality={80}
            sizes="(max-width: 768px) 100vw, 1200px"
          />

          {/* Play Button - bottom right */}
          <div className="absolute bottom-3 right-3">
            <button
              onClick={handlePlay}
              className="group bg-[#C2A349]/70 backdrop-blur-sm text-white rounded-full w-10 h-10 flex justify-center items-center shadow-md hover:w-20 hover:rounded-2xl transition-all duration-300 ease-in-out hover:bg-[#C2A349]/90"
            >
              <Play className="w-5 h-5 fill-white" />
            </button>
          </div>
        </>
      ) : (
        // Embed YouTube video
        <iframe
          className="absolute top-0 left-0 w-full h-full object-cover rounded-lg"
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&controls=0&rel=0`}
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
      )}
    </div>
  );
};

export default VideoCard;
