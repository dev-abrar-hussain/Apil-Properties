import { qaFetch } from '@/utils/apilgpt/qaFetch';
import Link from 'next/link';
import { CategoryResponse } from '@/types/apilgpt/qaResponse';

export default async function QuestionCategoriesPage() {

    const data = await qaFetch<CategoryResponse>('faq-categories');
    const categories = data?.categories || [];

    return (
        <div className="bg-gray-100 flex flex-col items-center justify-center py-12">
            <div className="max-w-4xl w-full px-4 sm:px-8">
                <h1 className="text-2xl sm:text-4xl font-bold text-center mb-6 sm:mb-10 text-gray-800">
                    Dubai, Abu Dhabi & Sharjah Real Estate FAQs - 2025 Guide to Buying
                </h1>

                {/*categories*/}
                <ul className="divide-y divide-gray-200">
                    {categories.length > 0 ? (
                        categories.map((category) => (
                            <li key={category.slug} className="py-2 sm:py-4">
                                <Link
                                    href={`/question/${category.slug}`}
                                    className="flex justify-between items-center p-2 sm:p-4 bg-white rounded-lg shadow-sm hover:shadow-lg transition-all hover:bg-gray-50"
                                >
                                    <h2 className="text-sm sm:text-lg font-medium text-gray-800">
                                        {category.name}
                                    </h2>
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </Link>
                            </li>
                        ))
                    ) : (
                        <li className="py-2 sm:py-4">No categories available.</li>
                    )}
                </ul>
            </div>
        </div>
    );
}
