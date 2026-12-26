"use client";

import { formatArabicDate } from "@/utils/arabicFormat";

interface TimelineItem {
  label: string;
  dateText: string;
}

interface ProjectTimelineProps {
  timeline: TimelineItem[];
  handoverDate: string;
}

export default function ProjectTimeline({ timeline }: ProjectTimelineProps) {
  return (
    <div className="py-8">
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-4 md:left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary to-secondary" />

        {/* Timeline Items */}
        <div className="space-y-8">
          {timeline.map((item, index) => (
            <div key={index} className="relative pl-12 md:pl-20">
              {/* Timeline Dot */}
              <div className="absolute left-0 md:left-4 top-1 w-8 h-8 bg-white border-4 border-primary rounded-full shadow-md flex items-center justify-center">
                <div className="w-2 h-2 bg-primary rounded-full" />
              </div>

              {/* Content */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6 shadow-sm hover:shadow-md transition-shadow">
                <h4 className="text-lg md:text-xl font-bold text-black mb-1">
                  {item.label}
                </h4>
                <p className="text-sm md:text-base text-gray-600 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  {formatArabicDate(item.dateText)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
