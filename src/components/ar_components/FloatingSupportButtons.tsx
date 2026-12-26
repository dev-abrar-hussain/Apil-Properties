"use client";

import { usePopupOpen } from "../common/usePopupOpen";

type FloatingSupportButtonsProps = {
  phoneNumber: string;
  whatsappNumber: string;
};

export default function FloatingSupportButtons({
  phoneNumber,
  whatsappNumber,
}: FloatingSupportButtonsProps) {
  const isPopupOpen = usePopupOpen();

  if (isPopupOpen) return null;

  return (
    <div className="bg-[#E3F4F9] py-2 md:py-0 md:bg-transparent fixed bottom-0 md:bottom-5 right-0 md:right-5 flex gap-x-4 z-[500] text-xs w-full md:w-auto justify-center bg-opacity-90">
      <a
        href={`tel:${phoneNumber}`}
        className="bg-blue-600 text-white px-6 py-3 rounded-md shadow-lg hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        اتصل الآن
      </a>
      <a
        href={`https://wa.me/${whatsappNumber}`}
        className="bg-green-500 text-white px-6 py-3 rounded-md shadow-lg hover:bg-green-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
      >
        واتساب
      </a>
    </div>
  );
}
