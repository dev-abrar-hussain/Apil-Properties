import React from "react";
import Image from "next/image";
import { ImageProps } from "@/types/image";

const ImageComponent: React.FC<ImageProps> = ({
  src,
  alt,
  width,
  height,
  fill,
  className,
  sizes,
  quality,
  priority,
  loading,
  placeholder,
  blurDataURL,
  unoptimized,
  onError,
  fetchPriority,
}) => {
  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL;
  const fallbackSrc = "hero-image/2025/02/no-photo_1740737489.png";

  return (
    <Image
      src={src ? `${baseUrl}/${src}` : `${baseUrl}/${fallbackSrc}`}
      alt={alt}
      className={className || ""}
      loading={priority ? undefined : (loading ?? "lazy")}
      width={width}
      height={height}
      fill={fill}
      sizes={sizes}
      quality={quality ?? 65}
      priority={priority}
      placeholder={placeholder}
      blurDataURL={blurDataURL}
      unoptimized={unoptimized}
      onError={onError}
      fetchPriority={fetchPriority}
    />
  );
};

export default ImageComponent;
