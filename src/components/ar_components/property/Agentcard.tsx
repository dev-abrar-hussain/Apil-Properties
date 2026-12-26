"use client";

import type { IAgent } from "@/types/agent";
import ImageComponent from "../ui/ImageComponent";
import { formatArabicPhone } from "@/utils/arabicFormat";

interface AgentCardProps {
  agentData: IAgent;
  useParagraphTags?: boolean;
}

export default function AgentCard({
  agentData,
  useParagraphTags = false,
}: AgentCardProps) {
  if (!agentData) {
    return <div>جاري التحميل...</div>;
  }

  const { name, phone_number, email, image } = agentData;
  const CardTitleTag = useParagraphTags ? "p" : "h2";
  const AgentNameTag = useParagraphTags ? "p" : "h3";

  return (
    <div className="max-w-sm mx-auto bg-white border border-[#EEEEEE] rounded-xl pb-5">
      {/* Header Section */}
      <div className="relative flex justify-between items-center bg-secondary py-3 px-5 rounded-t-xl">
        <CardTitleTag className="text-base font-semibold text-white">
          تواصل مع الوكيل
        </CardTitleTag>
        <div className="flex items-center space-x-1">
          {/* Static Star Icon */}
        </div>
      </div>

      {/* Agent Info Section */}
      <div className="flex items-center p-5">
        <ImageComponent
          src={image}
          alt={name}
          width={80}
          height={80}
          className="rounded-md"
        />
        <div className="mr-4">
          <p className="text-sm text-[#999999]">وكيل عقارات</p>
          <AgentNameTag className="text-[22px] leading-7 font-semibold text-black">
            {name}
          </AgentNameTag>
          <p className="text-sm text-[#0D183C]">
            <span dir="ltr">{formatArabicPhone(phone_number)}</span>
          </p>
          <p className="text-sm text-[#0D183C]">{email}</p>
        </div>
      </div>

      {/* Action Buttons Section */}
      <div className="flex md:gap-x-3 gap-x-2 px-5 justify-center ">
        <a
          href={`tel:${phone_number}`}
          target="_blank"
          className="flex justify-center items-center text-[14px] leading-[17px] text-primary gap-1 border border-primary px-[15px] py-3 rounded-md"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 20 20"
          >
            <path
              id="Call"
              d="M17.07,2.927A10,10,0,1,0,20,10,10,10,0,0,0,17.07,2.927Zm-1.925,11h0v0l-.507.5a2.667,2.667,0,0,1-2.517.72A8.861,8.861,0,0,1,9.546,14a11.89,11.89,0,0,1-2.03-1.637A11.981,11.981,0,0,1,6,10.521,9.332,9.332,0,0,1,4.86,8.214a2.667,2.667,0,0,1,.667-2.723L6.12,4.9a.423.423,0,0,1,.6,0h0L8.593,6.771a.423.423,0,0,1,0,.6h0l-1.1,1.1A.9.9,0,0,0,7.4,9.638a12.865,12.865,0,0,0,1.317,1.537,12.786,12.786,0,0,0,1.733,1.457.9.9,0,0,0,1.153-.1l1.063-1.08a.423.423,0,0,1,.6,0h0l1.877,1.88A.423.423,0,0,1,15.144,13.93Z"
              transform="translate(0 0)"
              fill="#c2a349"
            />
          </svg>
          اتصل الآن
        </a>
        <a
          href={`mailto:${email}`}
          target="_blank"
          className="flex justify-center items-center text-[14px] leading-[17px] text-secondary gap-1 border border-secondary px-[15px] py-3 rounded-md"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 20 20"
          >
            <path
              id="البريد الإلكتروني"
              d="M10,10A10.011,10.011,0,0,1,0,0,10,10,0,0,1,20,0,10.011,10.011,0,0,1,10,10ZM4.56-2.908V3.083a.943.943,0,0,0,.942.941H14.5a.942.942,0,0,0,.941-.941V-2.908L11.165.122A2.008,2.008,0,0,1,10,.492,2.008,2.008,0,0,1,8.833.122ZM5.5-4.026a.942.942,0,0,0-.778.41l4.5,3.189A1.34,1.34,0,0,0,10-.18a1.339,1.339,0,0,0,.777-.247l4.5-3.189a.943.943,0,0,0-.776-.41Z"
              transform="translate(0 10)"
              fill="#113564"
            />
          </svg>
          راسلنا
        </a>
        <a href={`https://wa.me/${phone_number}`} target="_blank">
          <svg
            id="Whatsapp"
            xmlns="http://www.w3.org/2000/svg"
            width="40"
            height="40"
            viewBox="0 0 40 40"
          >
            <path
              id="Path_100128"
              data-name="Path 100128"
              d="M20,40A20,20,0,1,1,40,20,20,20,0,0,1,20,40Z"
              fill="#25d366"
            />
            <g
              id="Group_43090"
              data-name="Group 43090"
              transform="translate(6.804 6.832)"
            >
              <g id="WA_Logo">
                <g id="Group_43089" data-name="Group_43089">
                  <path
                    id="Path_100129"
                    data-name="Path 100129"
                    d="M192.652,174.656a13.147,13.147,0,0,0-20.688,15.86l-1.864,6.812,6.968-1.828a13.11,13.11,0,0,0,6.28,1.6h0a13.152,13.152,0,0,0,9.3-22.444Zm-9.3,20.224h0a10.892,10.892,0,0,1-5.56-1.524l-.4-.236-4.136,1.084,1.1-4.032-.26-.412a10.925,10.925,0,1,1,9.256,5.12Zm5.992-8.184c-.328-.164-1.944-.96-2.244-1.068s-.52-.164-.74.164-.848,1.068-1.04,1.288-.384.248-.712.084a8.933,8.933,0,0,1-2.64-1.632,9.973,9.973,0,0,1-1.828-2.276c-.192-.328-.02-.508.144-.672.148-.148.328-.384.492-.576a2.19,2.19,0,0,0,.328-.548.6.6,0,0,0-.028-.576c-.084-.164-.74-1.78-1.012-2.44-.268-.64-.536-.552-.74-.564s-.412-.012-.628-.012a1.209,1.209,0,0,0-.876.412,3.688,3.688,0,0,0-1.148,2.74,6.375,6.375,0,0,0,1.34,3.4,14.64,14.64,0,0,0,5.612,4.96,18.772,18.772,0,0,0,1.872.692,4.484,4.484,0,0,0,2.068.132,3.388,3.388,0,0,0,2.216-1.56,2.779,2.779,0,0,0,.192-1.56C189.9,186.944,189.676,186.864,189.348,186.7Z"
                    transform="translate(-170.1 -170.8)"
                    fill="#fff"
                    fillRule="evenodd"
                  />
                </g>
              </g>
            </g>
          </svg>
        </a>
      </div>
    </div>
  );
}
