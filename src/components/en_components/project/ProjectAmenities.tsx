"use client";

import ImageComponent from "../ui/ImageComponent";

interface AmenityItem {
  text: string;
  image?: string | null;
  image_alt?: string | null;
}

interface ProjectAmenitiesProps {
  amenities: AmenityItem[];
  description?: string;
}

export default function ProjectAmenities({ amenities, description }: ProjectAmenitiesProps) {
  return (
    <div className="py-8">
      {description && (
        <div className="rich-editor-content text-base md:text-lg text-gray-700 mb-6 leading-relaxed max-w-4xl" dangerouslySetInnerHTML={{__html: description}} />
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {amenities.map((amenity, index) => (
          <div
            key={index}
            className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md hover:border-primary transition-all group"
          >
            <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              {amenity.image ? (
                <ImageComponent
                  src={amenity.image}
                  alt={amenity.image_alt || amenity.text}
                  width={24}
                  height={24}
                  className="object-contain"
                />
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary"
                >
                  <path d="M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" />
                </svg>
              )}
            </div>
            <span className="text-sm md:text-base font-medium text-gray-800 group-hover:text-primary transition-colors">
              {amenity.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
