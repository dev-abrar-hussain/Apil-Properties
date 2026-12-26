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
    error = "رابط إلغاء الاشتراك غير صالح";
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

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      await response.json();
    } catch (err) {
      console.error("Error unsubscribing:", err);
      error = "حدث خطأ ما. يرجى المحاولة مرة أخرى لاحقاً.";
    }
  }

  if (error) {
    return (
      <main className="min-h-screen flex justify-center items-center">
        <div className="w-full max-w-xl p-10 text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-4">خطأ</h1>
          <p className="text-lg text-gray-600 mb-8">{error}</p>
          <Link
            href="/ar"
            className="flex justify-center gap-2 items-center shadow-md text-base bg-primary text-white backdrop-blur-md isolation-auto border-gray-50 before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-2 overflow-hidden rounded-lg group"
          >
            العودة إلى الصفحة الرئيسية
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex justify-center">
      <div className="w-full max-w-xl p-10 text-center pt-24">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          تم إلغاء اشتراكك بنجاح
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          لن تتلقى رسائلنا الإخبارية بعد الآن عبر البريد الإلكتروني. إذا كان هذا عن طريق الخطأ، يمكنك إعادة الاشتراك في أي وقت عبر موقعنا.
        </p>
        <Link
          href="/ar"
          className="flex justify-center gap-2 items-center shadow-md text-base bg-primary text-white backdrop-blur-md isolation-auto border-gray-50 before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-2 overflow-hidden rounded-lg group"
        >
          العودة إلى الصفحة الرئيسية
        </Link>
      </div>
    </main>
  );
}
