import type { Metadata } from "next";
import AuthorInfo from '@/en_components/author/AuthorInfo';
import PersonSchema from './../schema/Person';
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";

export const metadata: Metadata = {
  alternates: {
    canonical: buildCanonicalUrl("/author"),
    languages: buildLanguageAlternates("/author"),
  },
};

export default function Home() {
  return (
    <main>
      <PersonSchema />
      <AuthorInfo />
    </main>
  );
}


























// "use client";
// import React from "react";

// export default function AuthorPage() {
//   return (
//     <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
//       <div className="max-w-3xl w-full bg-white rounded-2xl shadow-lg overflow-hidden">
//         {/* Header Section */}
//         <div className="flex flex-col items-center p-8 border-b border-gray-200">
//           <img
//             src="https://via.placeholder.com/150"
//             alt="Author"
//             className="w-32 h-32 rounded-full object-cover border-4 border-green-500 shadow-md"
//           />
//           <h1 className="mt-4 text-3xl font-bold text-gray-800">
//             John Doe
//           </h1>
//           <p className="text-gray-500 mt-1">Author & Content Creator</p>
//         </div>

//         {/* Bio Section */}
//         <div className="p-8 space-y-4">
//           <h2 className="text-xl font-semibold text-gray-800">About Me</h2>
//           <p className="text-gray-600 leading-relaxed">
//             Hi! I’m John, a passionate writer and storyteller with over 10 years
//             of experience crafting engaging content. My goal is to inspire,
//             entertain, and inform readers through compelling narratives and
//             thoughtful analysis.
//           </p>
//         </div>

//         {/* Stats Section */}
//         <div className="grid grid-cols-3 text-center border-t border-gray-200">
//           <div className="p-6">
//             <p className="text-2xl font-bold text-green-600">120</p>
//             <p className="text-gray-500 text-sm">Articles</p>
//           </div>
//           <div className="p-6 border-x border-gray-200">
//             <p className="text-2xl font-bold text-green-600">50K+</p>
//             <p className="text-gray-500 text-sm">Readers</p>
//           </div>
//           <div className="p-6">
//             <p className="text-2xl font-bold text-green-600">10</p>
//             <p className="text-gray-500 text-sm">Years</p>
//           </div>
//         </div>

//         {/* Social Links */}
//         <div className="p-8 flex items-center justify-center gap-4">
//           <a
//             href="#"
//             className="px-4 py-2 bg-green-500 text-white rounded-full shadow hover:bg-green-600 transition"
//           >
//             Follow
//           </a>
//           <a
//             href="#"
//             className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full shadow hover:bg-gray-200 transition"
//           >
//             Message
//           </a>
//         </div>
//       </div>
//     </div>
//   );
// }
