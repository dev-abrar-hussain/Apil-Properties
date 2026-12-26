// import { Fetch } from "@/utils/fetch";
import { FetchAr } from "@/utils/fetchAr";

export const metadata = {
  title: "الشروط والأحكام | Apil Properties",
  description: "تعرف على الشروط والأحكام لشركة Apil العقارية في دبي.",  
  keywords: "الشروط والأحكام, Apil Properties, عقارات, دبي",
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/terms-and-conditions`,
    languages: {
      ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/terms-and-conditions`,
      en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/terms-and-conditions`,
      'x-default': `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/terms-and-conditions`,
    },
  },
};

import type { IContactUs, IContactUsResponse } from "@/types/contactUs";
import { formatArabicPhone } from "@/utils/arabicFormat";
export default async function TermsAndConditions() {
  const response = await FetchAr<IContactUsResponse>("contact-us?");
  const contactinfo: IContactUs = response?.data[0];

  return (
    <div className="custom-container mx-auto p-6">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">
          الشروط والأحكام
        </h1>
      </header>

      <section className="space-y-6">
        {/* <h2 className="text-xl font-semibold text-gray-700">تاريخ السريان: [أدخل التاريخ]</h2> */}
        <p className="text-gray-600">
          مرحباً بك في APIL Properties. باستخدامك لموقعنا الإلكتروني (الموقع)، فإنك توافق على الالتزام بالشروط والأحكام الموضحة أدناه. إذا لم توافق على هذه الشروط، يرجى عدم استخدام الموقع.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          1. استخدام الموقع الإلكتروني
        </h3>
        <p className="text-gray-600">
          توافق على استخدام موقع APIL Properties فقط للأغراض القانونية وبطريقة لا تنتهك حقوق أو تقيد أو تمنع استخدام الآخرين للموقع. يشمل السلوك المحظور نقل محتوى مسيء أو غير قانوني أو تعطيل التدفق الطبيعي للتواصل على المنصة.
        </p>
        <p className="text-gray-600">
          نحتفظ بالحق في تقييد أو إنهاء وصولك إلى الموقع إذا اعتقدنا أنك تستخدمه بشكل غير مناسب أو مخالف لهذه الشروط.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          2. الملكية الفكرية
        </h3>
        <p className="text-gray-600">
          جميع محتويات هذا الموقع - بما في ذلك على سبيل المثال لا الحصر النصوص، الصور، الفيديوهات، الرسومات، الشعارات، عناصر التصميم، والكود - هي ملكية لـ APIL Properties أو الجهات المرخصة لها. هذه المحتويات محمية بموجب قوانين حقوق النشر والعلامات التجارية والملكية الفكرية الدولية.
        </p>
        <p className="text-gray-600">
          يمكنك عرض أو تحميل أو طباعة أجزاء من المحتوى للاستخدام الشخصي وغير التجاري فقط. يُحظر تماماً إعادة إنتاج أو توزيع أو تعديل أي مادة دون إذن كتابي صريح من APIL Properties.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          3. قوائم العقارات ودقة المعلومات
        </h3>
        <p className="text-gray-600">
          نسعى جاهدين لضمان أن جميع قوائم العقارات والمعلومات ذات الصلة على موقعنا دقيقة وكاملة ومحدثة، لكننا لا نضمن دقة أو موثوقية هذه المعلومات.
        </p>
        <p className="text-gray-600">
          أسعار العقارات وتوافرها وخطط الدفع والمواصفات قابلة للتغيير دون إشعار مسبق.
        </p>
        <p className="text-gray-600">
          لا تتحمل APIL Properties أي مسؤولية عن أي خسارة أو ضرر ناتج عن الاعتماد على المعلومات المنشورة على هذا الموقع.
        </p>
        <p className="text-gray-600">
          ننصح المستخدمين بالتحقق من جميع تفاصيل العقارات مع مستشارينا قبل اتخاذ أي قرار شراء أو استثمار.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          4. مسؤوليات المستخدم
        </h3>
        <p className="text-gray-600">
          توافق على تقديم معلومات صحيحة ودقيقة وحديثة إذا قمت بتقديم استفسارات أو التسجيل لدينا. أنت وحدك المسؤول عن الحفاظ على سرية حسابك وعن أي أنشطة تتم من خلاله.
        </p>
        <p className="text-gray-600">كما توافق على عدم:</p>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            استخدام الموقع لأي نشاط احتيالي أو غير قانوني.
          </li>
          <li className="text-gray-600">
            محاولة الوصول غير المصرح به إلى أي جزء من الموقع.
          </li>
          <li className="text-gray-600">
            التدخل في تشغيل الموقع، بما في ذلك الاختراق أو نقل الفيروسات.
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">
          5. روابط الأطراف الثالثة
        </h3>
        <p className="text-gray-600">
          قد يحتوي موقعنا على روابط لمواقع خارجية تديرها جهات أخرى. يتم توفير هذه الروابط لراحتك ولا تعني المصادقة عليها. لا تتحمل APIL Properties أي مسؤولية عن محتوى أو أمان أو ممارسات أي مواقع خارجية.
        </p>
        <p className="text-gray-600">
          الوصول إلى روابط الأطراف الثالثة يكون على مسؤوليتك الخاصة، وننصحك بمراجعة شروطهم وسياسات الخصوصية الخاصة بهم.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          6. تحديد المسؤولية
        </h3>
        <p className="text-gray-600">
          لا تتحمل APIL Properties أو الشركات التابعة لها أي مسؤولية عن أي أضرار مباشرة أو غير مباشرة أو عرضية أو خاصة أو تبعية تنشأ عن أو تتعلق باستخدامك للموقع.
        </p>
        <p className="text-gray-600">يشمل ذلك، على سبيل المثال لا الحصر:</p>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">فقدان الأرباح أو الإيرادات</li>
          <li className="text-gray-600">الأخطاء أو السهو في المحتوى</li>
          <li className="text-gray-600">
            عدم إمكانية الوصول إلى الموقع أو توقفه عن العمل
          </li>
          <li className="text-gray-600">
            أي اعتماد على قوائم العقارات أو المعلومات على هذه المنصة
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">7. التعويض</h3>
        <p className="text-gray-600">
          توافق على تعويض وحماية APIL Properties ومديريها وموظفيها والشركات التابعة لها من أي مطالبات أو مسؤوليات أو أضرار أو خسائر أو نفقات - بما في ذلك أتعاب المحاماة - تنشأ عن استخدامك للموقع أو خرقك لهذه الشروط والأحكام.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          8. التغييرات على الشروط
        </h3>
        <p className="text-gray-600">
          نحتفظ بالحق في تحديث أو تعديل هذه الشروط والأحكام في أي وقت دون إشعار مسبق. سيتم نشر أي تغييرات على هذه الصفحة، ويعتبر استمرارك في استخدام الموقع قبولاً لتلك التغييرات.
        </p>
        <p className="text-gray-600">
          ننصحك بمراجعة هذه الصفحة بشكل دوري للبقاء على اطلاع بأي تحديثات.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          9. القانون والاختصاص القضائي
        </h3>
        <p className="text-gray-600">
          تخضع هذه الشروط والأحكام وتفسر وفقاً لقوانين دولة الإمارات العربية المتحدة. أي نزاعات تنشأ عن أو تتعلق بهذه الشروط ستكون خاضعة للاختصاص الحصري لمحاكم دولة الإمارات.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          10. معلومات التواصل
        </h3>
        <p className="text-gray-600">
          إذا كان لديك أي أسئلة أو استفسارات حول هذه الشروط، يرجى التواصل معنا:
        </p>
        <p className="text-gray-600 font-semibold">APIL Properties</p>
        <a
          className="leading-10"
          href="https://www.google.com/maps/place/APIL+Properties-+Azur+Properties+Investment+Limited/@25.248996,55.3175951,17z/data=!3m1!5s0x3e5f5d298ce4addf:0xb687dcf878878118!4m6!3m5!1s0x3e5f696206f5b821:0xc9cdcbe0c00db2!8m2!3d25.2489912!4d55.3200949!16s%2Fg%2F11kyypxbmz?entry=ttu&g_ep=EgoyMDI1MDMxOS4yIKXMDSoASAFQAw%3D%3D"
        >
          <div
            className="text-gray-600"
            dangerouslySetInnerHTML={{ __html: contactinfo.address }}
          ></div>
        </a>
        <a className="leading-10" href={`mailto:${contactinfo.email}`}>
          <p className="text-gray-600">{contactinfo.email}</p>
        </a>
        <a className="leading-10" href={`tel:${contactinfo.phone_number}`}>
          <p className="text-gray-600">
            <span dir="ltr">{formatArabicPhone(contactinfo.phone_number)}</span>
          </p>
        </a>

        <p className="text-gray-600">
          باستخدامك لهذا الموقع، فإنك تؤكد أنك قرأت وفهمت ووافقت على الالتزام بهذه الشروط والأحكام.
        </p>
      </section>
    </div>
  );
}
