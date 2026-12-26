"use client";

import ErrorPage from "@/en_components/page/ErrorPage";
import { useEffect } from "react";

export default function Error({ reset }: { reset: () => void }) {
  useEffect(() => {
    console.error("An unexpected error occurred.");
  }, []);

  return <ErrorPage reset={reset} />;
}
