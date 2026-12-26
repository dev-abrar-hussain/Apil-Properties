
import { qaFetch } from '@/utils/apilgpt/qaFetch';
import Link from 'next/link';
import { CategoryFaqResponse } from '@/types/apilgpt/qaResponse';

interface CategoryQuestion {
  params: Promise<{ category: string }>;
}

export default async function CategoryPage ({ params }: CategoryQuestion) {
  const { category } = await params;

    const data = await qaFetch<CategoryFaqResponse>(`faqs?category_slug=${category}`);
        const questions = data?.faqs || [];

  return (
    <div className=" bg-gray-100 flex flex-col items-center justify-center py-8 sm:py-12">
        <div className="w-full max-w-4xl px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-center mb-8 sm:mb-10 text-gray-800 capitalize">
                {questions[0].category} Questions
            </h1>
            <ul className="divide-y divide-gray-200">
                {questions.map((question) => (
                    <li key={question.question_slug} className="py-3 sm:py-4">
                        <Link
                            href={`/question/${category}/${question.question_slug}`}
                            className="flex justify-between items-center p-3 sm:p-4 bg-white rounded-lg shadow-sm hover:shadow-lg transition-all hover:bg-gray-50"
                        >
                            <h2 className="text-base sm:text-lg font-medium text-gray-800">
                                {question.question}
                            </h2>
                            <span className="text-xl sm:text-2xl font-bold text-gray-500">?</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    </div>
  );
};
