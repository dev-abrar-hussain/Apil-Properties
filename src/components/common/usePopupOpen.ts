"use client";

import { useEffect, useState } from "react";

const OVERLAY_MIN_Z_INDEX = 500;

const isVisible = (element: HTMLElement) => {
  const style = window.getComputedStyle(element);
  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    style.opacity !== "0"
  );
};

const hasFullScreenModalOverlay = () => {
  const candidates = document.querySelectorAll<HTMLElement>(
    ".fixed.inset-0, [class*='fixed'][class*='inset-0']",
  );

  for (const element of candidates) {
    if (!isVisible(element)) continue;

    const style = window.getComputedStyle(element);
    if (style.position !== "fixed") continue;

    const zIndex = Number.parseInt(style.zIndex || "0", 10);
    if (Number.isNaN(zIndex) || zIndex < OVERLAY_MIN_Z_INDEX) continue;

    const rect = element.getBoundingClientRect();
    const coversViewport =
      rect.width >= window.innerWidth * 0.9 &&
      rect.height >= window.innerHeight * 0.9;

    if (!coversViewport) continue;

    const className =
      typeof element.className === "string" ? element.className : "";
    const backgroundColor = style.backgroundColor.replace(/\s+/g, "");
    const hasNonTransparentBackground =
      backgroundColor !== "rgba(0,0,0,0)" &&
      backgroundColor !== "transparent";

    const hasBackdrop =
      className.includes("bg-black") ||
      className.includes("bg-opacity") ||
      hasNonTransparentBackground;

    if (hasBackdrop) return true;
  }

  return false;
};

export const usePopupOpen = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  useEffect(() => {
    const detectPopupState = () => {
      const bodyScrollLocked = document.body.style.overflow === "hidden";
      const hasModalOverlay = hasFullScreenModalOverlay();
      setIsPopupOpen(bodyScrollLocked || hasModalOverlay);
    };

    detectPopupState();

    const observer = new MutationObserver(detectPopupState);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    window.addEventListener("resize", detectPopupState);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", detectPopupState);
    };
  }, []);

  return isPopupOpen;
};
