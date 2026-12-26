"use client";

import ErrorPage from "@/en_components/page/ErrorPage";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (error) {
      console.error("English route error boundary:", error);
    }
  }, [error]);

  return <ErrorPage reset={reset} />;
}
