import { CachedFetchAr } from "@/utils/fetchAr";
import type { IContactUs, IContactUsResponse } from "@/types/contactUs";
import { formatArabicPhone } from "@/utils/arabicFormat";

export const revalidate = 0;

export const metadata = {
  title: "سياسة الخصوصية | Apil Properties",
  description: "تعرف على سياسة الخصوصية لشركة Apil العقارية في دبي.",
  keywords: "سياسة الخصوصية, Apil Properties, عقارات, دبي",
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/privacy-policy`,
    languages: {  
      ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/privacy-policy`,
      en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/privacy-policy`,
      'x-default': `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/privacy-policy`,
    },
  },
};

export default async function PrivacyPolicy() {
  let contactinfo: IContactUs | null = null;

  try {
    const response = await CachedFetchAr<IContactUsResponse>("contact-us?");
    contactinfo = response?.data?.[0] ?? null;
  } catch (error) {
    console.error("Error fetching Arabic contact info for privacy policy:", error);
  }

  return (
    <div className="custom-container mx-auto p-6">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">سياسة الخصوصية</h1>
      </header>

      <section className="space-y-6">
        <p className="text-gray-600">
          في شركة APIL Properties، نحن ملتزمون بحماية خصوصيتك. توضح سياسة الخصوصية هذه كيفية جمع واستخدام وحماية بياناتك الشخصية عند استخدامك لموقعنا الإلكتروني وخدماتنا. من خلال الوصول إلى موقعنا أو استخدامه، فإنك توافق على الممارسات الموضحة في هذه السياسة.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          1. المعلومات التي نجمعها
        </h3>
        <p className="text-gray-600">
          نحن نجمع نوعين من المعلومات عند زيارتك لموقعنا الإلكتروني:
        </p>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            <strong>المعلومات الشخصية:</strong> يشمل ذلك أي بيانات تقدمها عند التسجيل أو تقديم استفسارات أو التفاعل مع خدماتنا، مثل اسمك، عنوان بريدك الإلكتروني، رقم هاتفك، وأي تفاصيل أخرى ذات صلة بتواصلك معنا.
          </li>
          <li className="text-gray-600">
            <strong>المعلومات غير الشخصية:</strong> قد نقوم أيضًا بجمع بيانات غير محددة للهوية مثل عنوان الـ IP الخاص بك، نوع المتصفح، نظام التشغيل، والمعلومات التي يتم جمعها من خلال ملفات تعريف الارتباط (الكوكيز) لتحسين تجربتك على الموقع.
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">
          2. كيف نستخدم معلوماتك
        </h3>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            <strong>لتقديم الخدمات:</strong> للرد على استفساراتك، ومعالجة المعاملات، وتلبية أي خدمات تطلبها.
          </li>
          <li className="text-gray-600">
            <strong>للتواصل معك:</strong> لإرسال التحديثات، النشرات البريدية، والعروض الترويجية المتعلقة بخدماتنا. يمكنك إلغاء الاشتراك في أي وقت.
          </li>
          <li className="text-gray-600">
            <strong>لتحسين موقعنا:</strong> لتحليل سلوك المستخدم وتحسين محتوى ووظائف الموقع.
          </li>
          <li className="text-gray-600">
            <strong>للامتثال للمتطلبات القانونية:</strong> للوفاء بالالتزامات القانونية أو الاستجابة للطلبات القانونية عند الحاجة.
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">
          3. مشاركة معلوماتك
        </h3>
        <p className="text-gray-600">
          نحن لا نبيع أو نؤجر معلوماتك الشخصية. ومع ذلك، قد نشارك بياناتك مع أطراف ثالثة في الحالات التالية:
        </p>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            <strong>مقدمو الخدمات:</strong> قد نشارك معلوماتك مع شركاء موثوقين أو مزودي خدمات يساعدوننا في تشغيل الموقع أو تقديم الخدمات، وذلك بموجب اتفاقيات سرية.
          </li>
          <li className="text-gray-600">
            <strong>الامتثال القانوني:</strong> قد نفصح عن معلوماتك إذا كان ذلك مطلوبًا بموجب القانون أو لحماية حقوقنا أو ممتلكاتنا أو سلامتنا أو حقوق الآخرين.
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">
          4. أمان البيانات
        </h3>
        <p className="text-gray-600">
          نحن نطبق تدابير أمان معقولة لحماية بياناتك الشخصية. ومع ذلك، لا توجد وسيلة نقل بيانات عبر الإنترنت أو تخزين إلكتروني آمنة تمامًا. نسعى جاهدين لحماية معلوماتك الشخصية، لكن لا يمكننا ضمان الأمان المطلق.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">5. حقوقك</h3>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            <strong>الوصول:</strong> يمكنك طلب الوصول إلى البيانات الشخصية التي نحتفظ بها عنك.
          </li>
          <li className="text-gray-600">
            <strong>التصحيح:</strong> يمكنك طلب تصحيح أي معلومات غير دقيقة أو غير كاملة.
          </li>
          <li className="text-gray-600">
            <strong>الحذف:</strong> يمكنك طلب حذف معلوماتك الشخصية، مع مراعاة الالتزامات القانونية والتعاقدية.
          </li>
        </ul>
        <p className="text-gray-600">
          لممارسة هذه الحقوق، يرجى التواصل معنا باستخدام التفاصيل أدناه.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">6. ملفات تعريف الارتباط (الكوكيز)</h3>
        <p className="text-gray-600">
          يستخدم موقعنا الإلكتروني ملفات تعريف الارتباط لتحسين تجربة التصفح وتحليل استخدام الموقع. يمكنك إدارة تفضيلات الكوكيز من خلال إعدادات المتصفح. يرجى ملاحظة أن بعض أجزاء الموقع قد لا تعمل بالشكل المطلوب إذا تم تعطيل الكوكيز.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          7. روابط الأطراف الثالثة
        </h3>
        <p className="text-gray-600">
          قد يحتوي موقعنا على روابط لمواقع خارجية لا نديرها نحن. نحن غير مسؤولين عن ممارسات الخصوصية أو محتوى هذه المواقع. ننصحك بمراجعة سياسات الخصوصية الخاصة بهم قبل تقديم أي معلومات شخصية.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          8. خصوصية الأطفال
        </h3>
        <p className="text-gray-600">
          خدماتنا غير موجهة للأطفال دون سن 18 عامًا. نحن لا نجمع معلومات شخصية عن قصد من الأطفال. إذا علمنا أننا جمعنا مثل هذه البيانات عن غير قصد، سنتخذ الإجراءات اللازمة لحذفها.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          9. التغييرات على سياسة الخصوصية
        </h3>
        <p className="text-gray-600">
          قد نقوم بتحديث سياسة الخصوصية هذه من وقت لآخر. سيتم نشر أي تغييرات على هذه الصفحة مع تحديث تاريخ السريان. ننصحك بمراجعة هذه السياسة بشكل دوري للبقاء على اطلاع بكيفية حماية معلوماتك.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">10. تواصل معنا</h3>
        <p className="text-gray-600">
          إذا كان لديك أي أسئلة أو استفسارات حول سياسة الخصوصية هذه، يرجى التواصل معنا:
        </p>
        <p className="text-gray-600 font-semibold">APIL Properties</p>
        {contactinfo?.address && (
          <a
            className="leading-10"
            href="https://www.google.com/maps/place/APIL+Properties-+Azur+Properties+Investment+Limited/@25.248996,55.3175951,17z/data=!3m1!5s0x3e5f5d298ce4addf:0xb687dcf878878118!4m6!3m5!1s0x3e5f696206f5b821:0xc9cdcbe0c00db2!8m2!3d25.2489912!4d55.3200949!16s%2Fg%2F11kyypxbmz?entry=ttu&g_ep=EgoyMDI1MDMxOS4yIKXMDSoASAFQAw%3D%3D"
          >
            <div
              className="text-gray-600"
              dangerouslySetInnerHTML={{ __html: contactinfo.address }}
            ></div>
          </a>
        )}
        {contactinfo?.email && (
          <a className="leading-10" href={`mailto:${contactinfo.email}`}>
            <p className="text-gray-600">{contactinfo.email}</p>
          </a>
        )}
        {contactinfo?.phone_number && (
          <a className="leading-10" href={`tel:${contactinfo.phone_number}`}>
            <p className="text-gray-600">
              <span dir="ltr">{formatArabicPhone(contactinfo.phone_number)}</span>
            </p>
          </a>
        )}
      </section>
    </div>
  );
}
