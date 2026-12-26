import SchemaScript from "@/components/apil-ui/structured-data/SchemaScript";
import {
  extractYouTubeVideoId,
  toYouTubeThumbnailUrl,
} from "@/utils/structured-data";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";
interface VideoSchemaProps {
  name: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  duration: string;
  embedUrl: string;
  preserveEmbedUrl?: boolean;
}

const VideoSchema: React.FC<VideoSchemaProps> = ({
  name,
  description,
  thumbnailUrl,
  uploadDate,
  duration = "PT0M41S",
  embedUrl,
  preserveEmbedUrl = false,
}) => {
  const sanitize = (htmlOrText: string) => {
    if (!htmlOrText) return "";

    return htmlOrText
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  };
  const providedName = sanitize(name);
  const sanitizedName = providedName || "APIL Properties Property Video";
  const sanitizedDescription = safeSchemaFirstSentence(
    description,
    providedName
      ? `Watch a real estate video about ${providedName} from APIL Properties.`
      : "Watch this real estate property video from APIL Properties.",
  );
  const videoId = extractYouTubeVideoId(embedUrl);
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: sanitizedName,
    description: sanitizedDescription,
    thumbnailUrl: toYouTubeThumbnailUrl(thumbnailUrl, embedUrl),
    uploadDate: uploadDate,
    duration: duration,
    embedUrl: preserveEmbedUrl
      ? embedUrl.trim()
      : videoId
        ? `https://www.youtube.com/embed/${videoId}`
        : embedUrl,
  };

  return <SchemaScript schema={schemaMarkup} />;
};

export default VideoSchema;
