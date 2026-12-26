"use client";

import React from "react";
import Link from "next/link";

const NotFoundPage = ({
  message = "Page not found.",
  additionalContent,
}: {
  message?: string;
  additionalContent?: React.ReactNode;
}) => {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-grow flex flex-col items-center justify-center text-center w-full bg-gray-100 px-6 py-12">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-800">
          {message}
        </h1>
        <p className="mt-4 text-gray-600 sm:text-lg">
          Sorry, the page youre looking for doesnt exist.
        </p>
        {additionalContent && <div className="mt-6">{additionalContent}</div>}
        <div className="mt-6 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <button
            onClick={() => window.history.back()}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-200 w-full sm:w-48"
          >
            Back
          </button>
          <Link
            href="/"
            className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-200 w-full sm:w-48"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
