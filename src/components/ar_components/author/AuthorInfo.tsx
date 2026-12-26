import Image from 'next/image';

// استيراد الأيقونات مباشرة
import TwitterIcon from './icons/TwitterIcon';
import LinkedinIcon from './icons/LinkedinIcon';

const AuthorInfo = () => {
  return (
    <section className="bg-slate-50 py-16 sm:py-24">
      <div className="max-w-5xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">

          <div className="flex-shrink-0">
            <Image
              src="/assets/images/author.jpg"
              alt="عادل رضا خان"
              width={200}
              height={200}
              className="rounded-full object-cover border-4 border-white shadow-lg"
            />
          </div>

          <div className="text-center md:text-right">
            <p className="text-base font-semibold text-secondary">عن الكاتب</p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-black mt-1">
              عادل خان
            </h1>
            <p className="mt-4 text-lg text-gray-600 leading-relaxed">
              عادل خان خبير في العقارات الفاخرة في دبي ولديه أكثر من 13 عامًا من الخبرة في سوق العقارات بدولة الإمارات العربية المتحدة.
              يشغل منصب رئيس مجلس إدارة شركة APIL Properties، والمتخصصة في العقارات الجاهزة والعقارات قيد الإنشاء في دبي.
              قام عادل بتوجيه مئات المستثمرين في نخلة جميرا، تلال الإمارات، ومجتمعات إعمار.
              تشمل خبرته استراتيجيات الاستثمار العقاري، تحليل العائد على الاستثمار، ورؤى السوق.
              يشارك عادل بانتظام الأدلة، الاتجاهات، والنصائح الاستثمارية لمساعدة المشترين على اتخاذ قرارات أكثر ذكاءً.
              وهو يُعتبر صوتًا موثوقًا في سوق العقارات في دبي والإمارات العربية المتحدة.
            </p>

            {/* روابط التواصل الاجتماعي */}
            <div className="mt-6 flex justify-center md:justify-start space-x-5">
              <a href="https://x.com/ApilProperties" className="text-gray-400 hover:text-gray-800">
                <TwitterIcon className="h-6 w-6" />
              </a>
              <a href="https://www.linkedin.com/in/adil-raza-khan-ail/" className="text-gray-400 hover:text-gray-800">
                <LinkedinIcon className="h-6 w-6" />
              </a>
            </div>
          </div>
        </div>

        {/* قسم الإحصائيات */}
        <div className="mt-16 border-t border-gray-200 pt-10">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            <div>
              <dt className="text-4xl font-bold text-primary">500+</dt>
              <dd className="mt-1 text-sm font-medium text-gray-500">مستثمر موجّه</dd>
            </div>
            <div>
              <dt className="text-4xl font-bold text-primary">13</dt>
              <dd className="mt-1 text-sm font-medium text-gray-500">سنوات خبرة</dd>
            </div>
            <div>
              <dt className="text-4xl font-bold text-primary">17K</dt>
              <dd className="mt-1 text-sm font-medium text-gray-500">متابع</dd>
            </div>
            <div>
              <dt className="text-4xl font-bold text-primary">250+</dt>
              <dd className="mt-1 text-sm font-medium text-gray-500">مقال مكتوب</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};

export default AuthorInfo;
