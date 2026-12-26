import React from "react";
import NotFoundPage from "@/ar_components/page/NotFoundPage";

const NotFound = ({
  message = "Page not found.",
  additionalContent,
}: {
  message?: string;
  additionalContent?: React.ReactNode;
}) => {
  return (
    <NotFoundPage message={message} additionalContent={additionalContent} />
  );
};

export default NotFound;
