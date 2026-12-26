"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

interface ApilVideoPlayerProps {
  title: string;
  videoUrl: string;
  posterUrl: string;
  fileType?: string | null;
}

export default function ApilVideoPlayer({
  title,
  videoUrl,
  posterUrl,
  fileType,
}: ApilVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[16px] bg-secondary shadow-[0px_14px_34px_#0000001C]">
      {isPlaying && videoUrl ? (
        <video
          controls
          autoPlay
          playsInline
          preload="metadata"
          poster={posterUrl}
          className="h-full w-full bg-black"
        >
          <source src={videoUrl} type={fileType || "video/mp4"} />
        </video>
      ) : (
        <button
          type="button"
          onClick={() => videoUrl && setIsPlaying(true)}
          className="group relative block h-full w-full"
          aria-label={`تشغيل ${title}`}
        >
          <Image
            src={posterUrl}
            alt={title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover transition duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-secondary/22 transition group-hover:bg-secondary/32" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-primary shadow-[0px_14px_34px_#0000003D] transition group-hover:scale-110 md:h-24 md:w-24">
              <Play className="ml-1 h-9 w-9 fill-current md:h-10 md:w-10" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
