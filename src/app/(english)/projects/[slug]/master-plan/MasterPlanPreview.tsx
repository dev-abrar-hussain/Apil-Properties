"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface MasterPlanPreviewProps {
  alt: string;
  src: string;
}

export default function MasterPlanPreview({
  alt,
  src,
}: MasterPlanPreviewProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="group block w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-left"
      >
        <div className="relative">
          <Image
            src={src}
            alt={alt}
            width={1400}
            height={900}
            className="h-[260px] w-full object-cover transition duration-300 group-hover:scale-[1.02] md:h-[440px]"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950/75 to-transparent px-4 py-4">
            <p className="text-sm font-semibold text-white md:text-base">
              Click to enlarge master plan
            </p>
            <span className="rounded-full border border-white/35 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              View Large
            </span>
          </div>
        </div>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <div className="flex h-full items-center justify-center">
            <div className="relative max-h-full max-w-[92vw]">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="absolute right-3 top-3 z-10 rounded-full bg-black/55 px-3 py-2 text-sm font-semibold text-white"
              >
                Close
              </button>
              <Image
                src={src}
                alt={alt}
                width={1600}
                height={1100}
                className="max-h-[90vh] w-auto rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
