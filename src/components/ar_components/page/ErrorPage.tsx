import React from "react";
import Link from "next/link";

interface ErrorPageProps {
  reset: () => void;
}

const ErrorPage: React.FC<ErrorPageProps> = ({
  reset,
}: {
  reset: () => void;
}) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 px-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-red-600 mb-4">
          عذراً! حدث خطأ غير متوقع
        </h1>
        <p className="text-gray-700 mb-6">
          يرجى المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية.
        </p>
        <div className="flex flex-col md:flex-row mx-auto gap-4 w-full max-w-xs md:max-w-md">
          <button
            onClick={reset}
            className="w-full px-6 py-2 bg-red-500 text-white rounded hover:bg-red-600 focus:ring-2 focus:ring-red-400 focus:outline-none"
          >
            إعادة المحاولة
          </button>
          <Link
            href="/ar"
            className="w-full px-6 py-2 bg-orange-400 text-white text-center rounded hover:bg-orange-500 focus:ring-2 focus:ring-orange-400 focus:outline-none"
          >
            الصفحة الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
