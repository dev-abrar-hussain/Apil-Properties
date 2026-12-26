"use client";


interface PropertyAmenitiesProps {
  amenities: {
    "Indoor Facility": string[];
    "Outdoor Facility": string[];
    "Lot Other Facility": string[];
  };
  title: string;
}

export default function PropertyAmenities({
  title,
  amenities,
}: PropertyAmenitiesProps) {
  if (!Object.keys(amenities).length) {
    return <p>جاري تحميل المرافق...</p>;
  }

  return (
    <>
      <div className="border-t py-10">
        <h2 className="text-[22px] leading-[28px] font-black text-black pb-3">
          المزايا والخدمات من {title}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {/* المرافق الداخلية */}
          {amenities["Indoor Facility"]?.length > 0 && (
            <div>
              <h3 className="text-[18px] leading-7 text-black font-bold">
                المرافق الداخلية
              </h3>
              <ul className="text-[16px] leading-7">
                {amenities["Indoor Facility"].map((item, index) => (
                  <li key={index}>
                    <span className="text-secondary"> &#9679; </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* المرافق الخارجية */}
          {amenities["Outdoor Facility"]?.length > 0 && (
            <div>
              <h3 className="text-[18px] leading-7 text-black font-bold">
                المرافق الخارجية
              </h3>
              <ul className="text-[16px] leading-7">
                {amenities["Outdoor Facility"].map((item, index) => (
                  <li key={index}>
                    <span className="text-secondary"> &#9679; </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* مرافق أخرى */}
          {amenities["Lot Other Facility"]?.length > 0 && (
            <div>
              <h3 className="text-[18px] leading-7 text-black font-bold">
                المرافق الأخرى
              </h3>
              <ul className="text-[16px] leading-7">
                {amenities["Lot Other Facility"].map((item, index) => (
                  <li key={index}>
                    <span className="text-secondary"> &#9679; </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
