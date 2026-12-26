"use client";


interface ProjectHighlightsProps {
  highlights: string[];
}

export default function ProjectHighlights({ highlights }: ProjectHighlightsProps) {
  return (
    <div className="py-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {highlights.map((highlight, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-4 bg-gray-50/50 border border-gray-200 rounded-lg hover:border-primary hover:bg-white hover:shadow-md transition-all duration-200"
          >
            <div className="flex-shrink-0 mt-0.5">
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
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <p className="text-sm leading-relaxed text-gray-700">
              {highlight}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
