import Link from "next/link";

interface IUnsubscribeResponse {
  message: string;
}

// ✅ Interface mein Promise add karein
interface UnsubscribePageProps {
  searchParams: Promise<{
    unsubscribe?: string;
  }>;
}

export default async function UnsubscribePage({
  searchParams,
}: UnsubscribePageProps) {
  // ✅ Await karein
  const params = await searchParams;
  const unsubscribeToken = params.unsubscribe;

  let error: string | null = null;

  if (!unsubscribeToken) {
    error = "Invalid unsubscribe link";
  } else {
    try {
      const response = await fetch(
        "https://lms.apilproperties.com/api/newsletter-unsubscribe",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            unsubscribe: unsubscribeToken,
          }),
          cache: "no-store",
        }
      );

      console.log("API Response Status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log("Error Response:", errorText);
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data: IUnsubscribeResponse = await response.json();
      console.log("Unsubscribe successful:", data);
    } catch (err) {
      console.error("Error unsubscribing:", err);
      error = "Something went wrong. Please try again.";
    }
  }

  if (error) {
    return (
      <main className="min-h-screen flex justify-center items-center">
        <div className="w-full max-w-xl p-10 text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-lg text-gray-600 mb-8">{error}</p>
          <Link
            href="/"
            className="flex justify-center gap-2 items-center shadow-md text-base bg-primary text-white backdrop-blur-md isolation-auto border-gray-50 before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-2 overflow-hidden rounded-lg group"
          >
            Go back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex justify-center">
      <div className="w-full max-w-xl p-10 text-center pt-24">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          You&apos;ve been unsubscribed
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          You will no longer receive our newsletter emails. If this was a
          mistake, you can subscribe again anytime from our website.
        </p>
        <Link
          href="/"
          className="flex justify-center gap-2 items-center shadow-md text-base bg-primary text-white backdrop-blur-md isolation-auto border-gray-50 before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-2 overflow-hidden rounded-lg group"
        >
          Go back to Home
        </Link>
      </div>
    </main>
  );
}