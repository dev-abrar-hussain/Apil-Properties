"use client";


// Define props interface
interface PropertyHighlightsProps {
  highlights: string[];
}

export default function PropertyHighlights({
  highlights,
}: PropertyHighlightsProps) {
  if (!highlights || highlights.length === 0) {
    return <p>لا توجد نقاط بارزة متاحة.</p>;
  }

  return (
    <div className="pb-10">
      <h2 className="text-[22px] leading-[28px] font-black text-black pb-3">
        أبرز المميزات:
      </h2>
      <ul className="text-base space-y-[15px]">
        {highlights.map((highlight, index) => (
          <li key={index} className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="18"
              viewBox="0 0 20 18"
            >
              <path
                id="Tick"
                d="M38.515,69.031a.44.44,0,0,1-.378-.213c-1.639-2.743-6.008-8.58-6.052-8.638a.425.425,0,0,1,.045-.562l1.343-1.3a.445.445,0,0,1,.559-.047l4.392,3.011a53.678,53.678,0,0,1,7.416-7.722,27.439,27.439,0,0,1,3.323-2.465.445.445,0,0,1,.226-.061h2.172a.438.438,0,0,1,.41.278.425.425,0,0,1-.118.475,61.067,61.067,0,0,0-8.811,10.55c-2.437,3.542-4.129,6.451-4.146,6.48a.44.44,0,0,1-.378.217Z"
                transform="translate(-32 -51.031)"
                fill="#0e69fe"
              />
            </svg>
            {highlight}
          </li>
        ))}
      </ul>
    </div>
  );
}
