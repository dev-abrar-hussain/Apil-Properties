import Link from "next/link";
import ImageComponent from "@/en_components/ui/ImageComponent";

interface ProjectCardProps {
  project: any;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const projectName = project.project_name || "N/A";
  const slug = project.slug || "#";
  const devName = project.developer?.name || "N/A";
  const projectImage = project.project_image || null;
  const imgAlt = project.project_img_alt || projectName;
  const communityName = project.community_area?.name || null;
  const categories = project.categories || [];
  const cityName =
    typeof project.city === "object" ? project.city?.name : project.city;
  const isDubai = cityName?.toLowerCase() === "dubai";

  const startingPrice = project.top_card?.starting_price || null;
  const handover = project.top_card?.handover || null;
  const paymentPlan = project.top_card?.payment_ratio || null;

  const formatPrice = (price: string | number | null) => {
    if (!price) return "On Request";
    if (typeof price === "string") {
      const num = parseInt(price.replace(/[^0-9]/g, ""));
      if (!isNaN(num) && num >= 1000000) {
        return `AED ${(num / 1000000).toFixed(1)}M`;
      }
      return price;
    }
    if (price >= 1000000) {
      return `AED ${(price / 1000000).toFixed(1)}M`;
    }
    return `AED ${price.toLocaleString()}`;
  };

  return (
    <Link href={`/projects/${slug}`}>
      <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 group">
        {/* Image */}
        <div className="relative h-56 overflow-hidden">
          {projectImage ? (
            <ImageComponent
              src={projectImage}
              alt={imgAlt}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400 text-sm">No Image</span>
            </div>
          )}

          {/* DLD Badge */}
          {isDubai && (
            <div className="absolute top-3 left-3 bg-green-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-lg">
              DLD Verified
            </div>
          )}

          {/* Categories Badges */}
          {categories.length > 0 && (
            <div className="absolute top-3 right-3 flex flex-wrap gap-1 justify-end max-w-[60%]">
              {categories.map((cat: any) => (
                <span
                  key={cat.id || cat.slug}
                  className="bg-white/90 backdrop-blur-sm text-gray-800 text-[10px] font-medium px-2 py-0.5 rounded shadow-md"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          )}

          {/* Price Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <div className="text-white">
              <div className="text-xs opacity-90">Starting from</div>
              <div className="text-xl font-bold">
                {formatPrice(startingPrice)}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Project Name */}
          <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-primary transition-colors line-clamp-1">
            {projectName}
          </h3>

          {/* Community & Developer Row */}
          <div className="flex items-center justify-between gap-2 text-xs text-gray-600 mb-4">
            <div className="flex items-center gap-1 flex-1 min-w-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="flex-shrink-0"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="truncate">{communityName || "N/A"}</span>
            </div>
            <div className="flex items-center gap-1 flex-1 min-w-0 justify-end">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="flex-shrink-0"
              >
                <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
                <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
              </svg>
              <span className="font-medium truncate text-right">{devName}</span>
            </div>
          </div>

          {/* Payment Plan & Handover */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-100">
            <div className="bg-gray-50 rounded-lg p-2.5">
              <div className="text-[10px] text-gray-500 mb-1">Payment Plan</div>
              <div className="text-xs font-bold text-primary">
                {paymentPlan || "On Request"}
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-2.5">
              <div className="text-[10px] text-gray-500 mb-1">Handover</div>
              <div className="text-xs font-bold text-primary">
                {handover || "On Request"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
