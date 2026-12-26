export interface ImageProps {
  src?: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  fill?: boolean;
  sizes?: string;
  quality?: number;
  priority?: boolean
  loading?: "lazy" | "eager";
  placeholder?: "empty" | "blur";
  blurDataURL?: string;
  unoptimized?: boolean;
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
  fetchPriority?: "high" | "low" | "auto";


}
