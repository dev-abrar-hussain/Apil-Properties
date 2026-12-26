"use client";

import { usePopupOpen } from "../common/usePopupOpen";

type FloatingSupportButtonsProps = {
  whatsappNumber: string;
};

export default function FloatingSupportButtons({
  whatsappNumber,
}: FloatingSupportButtonsProps) {
  const isPopupOpen = usePopupOpen();

  if (isPopupOpen) return null;

  return (
    <div className="fixed bottom-24 md:bottom-24 right-1 md:right-5 z-[9999] flex flex-row items-end justify-end w-full md:w-auto">
      <a
        href={`https://wa.me/${whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        className="group"
      >
        <div className="w-16 h-16 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-white opacity-20 rounded-full animate-ping"></div>
          <div className="relative z-10 transform group-hover:scale-110 transition-transform duration-200">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              fill="currentColor"
              className="w-8 h-8"
            >
              <path d="M16.002 2.667c-7.363 0-13.333 5.97-13.333 13.333 0 2.35.61 4.63 1.77 6.64L2.667 29.333l6.84-1.74A13.26 13.26 0 0016 29.333c7.364 0 13.333-5.97 13.333-13.333S23.366 2.667 16.002 2.667zm0 24a10.58 10.58 0 01-5.36-1.48l-.38-.23-4.06 1.03 1.08-3.96-.25-.41a10.68 10.68 0 01-1.64-5.65c0-5.887 4.78-10.667 10.667-10.667S26.667 10.113 26.667 16c0 5.886-4.78 10.667-10.665 10.667zm5.874-7.957c-.322-.162-1.908-.94-2.203-1.047-.296-.108-.512-.162-.727.162-.215.323-.833 1.047-1.02 1.263-.188.215-.376.242-.698.08-.322-.162-1.359-.501-2.589-1.597-.957-.854-1.603-1.907-1.792-2.229-.188-.323-.02-.497.142-.659.146-.147.322-.376.483-.565.162-.188.215-.323.322-.538.108-.215.054-.403-.027-.565-.081-.162-.727-1.75-.996-2.393-.263-.632-.532-.547-.727-.557l-.62-.01c-.214 0-.564.08-.86.403-.296.323-1.13 1.1-1.13 2.68s1.157 3.11 1.318 3.326c.162.215 2.273 3.474 5.51 4.868.77.332 1.37.531 1.838.68.772.246 1.474.212 2.03.129.619-.092 1.908-.78 2.179-1.533.27-.754.27-1.4.188-1.533-.081-.135-.296-.215-.619-.377z" />
            </svg>
          </div>
          <div className="absolute inset-0 rounded-full bg-[#25D366] opacity-75 blur-xl group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>

        <div className="absolute bottom-20 right-0 bg-gray-900 text-white text-sm px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
          Chat on WhatsApp
        </div>
      </a>
    </div>
  );
}
