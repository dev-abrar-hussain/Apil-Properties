import Image from "next/image";
import { toArabicDigits, formatArabicDate } from "@/utils/arabicFormat";

// Define props interface
interface ProjectDetailsProps {
  propertyData: {
    id: string | number | null;
    permit_number: string | null;
    property_type: string | null;
    status: string | null;
    city: string | null;
    name: string | null;
    added_on_date: string | null;
    permit_qr: string | null;
    dld_enabled: boolean;
  };
  title: string;
}

export default function ProjectDetails({
  propertyData,
  title,
}: ProjectDetailsProps) {
  if (!propertyData) {
    return <p>لا توجد تفاصيل للمشروع.</p>;
  }
  const cdnBaseUrl = "https://d2vz8s9a2x55ru.cloudfront.net/";

  return (
    <>
      <div className="border-t py-10">
        <h2 className="text-[22px] leading-[28px] font-black text-black pb-3">
          تفاصيل المشروع {title}:
        </h2>
        <div className="flex flex-wrap justify-between items-center">
          {/* القسم الأيسر (الجدول) */}
          <div className="w-full lg:w-2/3 mb-6 lg:mb-0">
            <table className="w-full text-sm sm:text-base text-[#333333]">
              <tbody>
                <tr>
                  <td>مرجع الوحدة</td>
                  <td className="pr-4 sm:pr-6 py-2">
                    :{" "}
                    <strong className="text-black pr-4 sm:pr-6">
                      {propertyData.id ? toArabicDigits(propertyData.id) : "غير متوفر"}
                    </strong>
                  </td>
                </tr>
                {propertyData.permit_number && (
                  <tr>
                    <td>رقم التصريح</td>
                    <td className="pr-4 sm:pr-6 py-2">
                      :{" "}
                      <strong className="text-black pr-4 sm:pr-6">
                        {toArabicDigits(propertyData.permit_number)}
                      </strong>
                    </td>
                  </tr>
                )}
                <tr>
                  <td>الغرض</td>
                  <td className="pr-4 sm:pr-6 py-2">
                    :{" "}
                    <strong className="text-black pr-4 sm:pr-6">
                      {propertyData.property_type || "غير متوفر"}
                    </strong>
                  </td>
                </tr>
                <tr>
                  <td>الحالة</td>
                  <td className="pr-4 sm:pr-6 py-2">
                    :{" "}
                    <strong className="text-black pr-4 sm:pr-6">
                      {propertyData.status || "غير متوفر"}
                    </strong>
                  </td>
                </tr>
                <tr>
                  <td>الإمارة</td>
                  <td className="pr-4 sm:pr-6 py-2">
                    :{" "}
                    <strong className="text-black pr-4 sm:pr-6">
                      {propertyData.city || "غير متوفر"}
                    </strong>
                  </td>
                </tr>
                <tr>
                  <td>اسم العقار</td>
                  <td className="pr-4 sm:pr-6 py-2">
                    :{" "}
                    <strong className="text-black pr-4 sm:pr-6">
                      {propertyData.name || "غير متوفر"}
                    </strong>
                  </td>
                </tr>
                <tr>
                  <td>تم إضافته في</td>
                  <td className="pr-4 sm:pr-6 py-2">
                    :{" "}
                    <strong className="text-black pr-4 sm:pr-6">
                      {propertyData.added_on_date ? formatArabicDate(propertyData.added_on_date) : "غير متوفر"}
                    </strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* القسم الأيمن (الصورة) */}
          {propertyData.dld_enabled === true && (
            <div className="w-full lg:w-1/3 flex justify-center lg:justify-end pl-0 lg:pl-20">
              <div className="bg-[#F6F9FF] rounded-md p-4 sm:p-[15px] text-center items-center w-40 sm:w-40">
                <Image
                  src={
                    propertyData?.permit_qr
                      ? cdnBaseUrl + propertyData.permit_qr
                      : "/assets/images/permit.png"
                  }
                  alt="صورة التصريح"
                  width={120}
                  height={120}
                  className="mx-auto"
                />
                <p className="text-sm sm:text-base text-black pt-2 sm:pt-[10px]">
                  تم التحقق من قبل دائرة الأراضي والأملاك
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
