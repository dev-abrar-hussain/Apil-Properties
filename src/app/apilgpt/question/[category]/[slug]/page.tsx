
import { qaFetch } from '@/utils/apilgpt/qaFetch';
import Link from 'next/link';
import { AnswerResponse, CategoryFaqResponse } from '@/types/apilgpt/qaResponse';


interface AnswerProps {
    params: Promise<{ slug: string }>;
}

export default async function SingleQuestionPage({ params }: AnswerProps) {
    const { slug } = await params;

    // Fetch the main question details using the question slug
    const question = await qaFetch<AnswerResponse>(`faq-by-question-slug?question_slug=${slug}`);

    // Fetch the related questions based on the category_slug of the current question
    const data = await qaFetch<CategoryFaqResponse>(`faqs?category_slug=${question.category_slug}`);
    const relatedquestions = data?.faqs || [];

    const questions = relatedquestions
        .filter((q) => q.question_slug !== question.question_slug)
        .slice(0, 5);

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Main Question Section */}
            <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 mb-6">
                    {question.question}
                </h1>
                <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-8">
                    {question.answer}
                </p>
            </div>

            {/* Related Questions Section */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-10 text-gray-800 capitalize">
                    {question.category} Questions
                </h1>
                <ul className="divide-y divide-gray-200">
                    {/* Loop through the fetched questions and render each as a related question */}
                    {questions.map((related) => (
                        <li key={related.question_slug} className="py-4">
                            <Link
                                href={`/question/${related.category_slug}/${related.question_slug}`}
                                className="flex flex-col sm:flex-row justify-between p-4 bg-white rounded-lg shadow-sm hover:shadow-lg transition-all hover:bg-gray-50"
                            >
                                <span className="text-lg font-medium text-gray-800">
                                    {related.question}
                                </span>
                                <span className="mt-2 sm:mt-0 text-2xl font-bold text-gray-500 hidden md:block">?</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
