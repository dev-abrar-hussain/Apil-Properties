// import Image from "next/image";
import PopupImage from "@/ar_components/inquiry/FloorPlanPopup";
import { formatArabicNumber } from "@/utils/arabicFormat";
import {
  isSinglePropertyCount,
  isStudioBedroom,
} from "@/utils/propertyPurpose";

interface FloorPlanProps {
  bedroom: number | string;
  no_of_bathroom: number;
  floor_plan_image: string | null;
  floor_plan_description: string;
  title: string;
  isCommercial?: boolean;

}

export default function FloorPlan({
  bedroom,
  no_of_bathroom,
  floor_plan_image,
  floor_plan_description,
  title,
  isCommercial = false,

}: FloorPlanProps) {
  const hasSingleBedroom =
    isStudioBedroom(bedroom) || isSinglePropertyCount(bedroom);
  const hasSingleBathroom = isSinglePropertyCount(no_of_bathroom);

  return (
    <div className="border-t py-10">
      <div className="flex justify-between">
        <h2 className="text-[22px] leading-[28px] font-black text-black pb-3">
          خطة الطابق من {title}
        </h2>
        <ul className="text-base text-[#999999] flex">
          <li>
            {isCommercial ? (
              <b className="text-black">Commercial</b>
            ) : (
              <>
                <b className="text-black">{bedroom}</b>{" "}
                {hasSingleBedroom ? "غرفة نوم" : "غرف نوم"}
              </>
            )} &nbsp; | &nbsp;
          </li>
          <li>
            <b className="text-black">{formatArabicNumber(no_of_bathroom)}</b>{" "}
            {hasSingleBathroom ? "حمام" : "حمامات"}
          </li>
        </ul>
      </div>
      <div className="bg-[#F5FBFF] border-[6px] border-[#F5FBFF] rounded-[20px]">

        {floor_plan_image && (
          <PopupImage floor_plan_image={floor_plan_image} />
        )}

        <div
          className="rich-editor-content p-5 text-[15px] leading-5"
          dangerouslySetInnerHTML={{ __html: floor_plan_description }}
        />
      </div>
    </div>
  );
}
