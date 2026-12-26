import { CachedFetch } from "@/utils/fetch";
import type { IContactUs, IContactUsResponse } from "@/types/contactUs";

export const revalidate = 0;

export const metadata = {
  title: "Privacy Policy | APIL Properties Dubai",
  description: "Read APIL Properties’ privacy policy to understand how we collect, use, and protect your personal information when you use our Dubai real estate website.",
  keywords: "Privacy Policy, APIL Properties, Dubai real estate, real estate website",
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/privacy-policy`,
    languages: {  
      en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/privacy-policy`,
      ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/privacy-policy`,
      'x-default': `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/privacy-policy`,
    },
  },
};

export default async function PrivacyPolicy() {
  let contactinfo: IContactUs | null = null;

  try {
    const response = await CachedFetch<IContactUsResponse>("contact-us");
    contactinfo = response?.data?.[0] ?? null;
  } catch (error) {
    console.error("Error fetching contact info for privacy policy:", error);
  }

  return (
    <div className="custom-container mx-auto p-6">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">Privacy Policy</h1>
      </header>

      <section className="space-y-6">
        {/* <h2 className="text-xl font-semibold text-gray-700">Effective Date: [Insert Date]</h2> */}
        <p className="text-gray-600">
          At APIL Properties, we are committed to protecting your privacy. This
          Privacy Policy outlines how we collect, use, and protect your personal
          data when you use our website and services. By accessing or using our
          website, you consent to the practices described in this policy.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          1. Information We Collect
        </h3>
        <p className="text-gray-600">
          We collect two types of information when you visit our website:
        </p>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            <strong>Personal Information:</strong> This includes any data you
            provide when you register, make inquiries, or engage with our
            services. This may include your name, email address, phone number,
            and other details relevant to your interaction with us.
          </li>
          <li className="text-gray-600">
            <strong>Non-Personal Information:</strong> We may also collect
            non-identifiable data such as your IP address, browser type,
            operating system, and information collected through cookies to
            enhance your user experience.
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">
          2. How We Use Your Information
        </h3>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            <strong>To Provide Services:</strong> To respond to your inquiries,
            process transactions, and fulfill any services requested by you.
          </li>
          <li className="text-gray-600">
            <strong>To Communicate with You:</strong> To send updates,
            newsletters, and promotional offers related to our services. You can
            opt out of marketing communications at any time.
          </li>
          <li className="text-gray-600">
            <strong>To Improve Our Website:</strong> To analyze user behavior
            and improve the content and functionality of our website.
          </li>
          <li className="text-gray-600">
            <strong>To Comply with Legal Requirements:</strong> To fulfill legal
            obligations or respond to legal requests when required.
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">
          3. Sharing Your Information
        </h3>
        <p className="text-gray-600">
          We do not sell or rent your personal information. However, we may
          share your data with third parties in the following cases:
        </p>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            <strong>Service Providers:</strong> We may share your information
            with trusted partners or service providers who assist us in
            operating the website or delivering services, subject to
            confidentiality agreements.
          </li>
          <li className="text-gray-600">
            <strong>Legal Compliance:</strong> We may disclose your information
            if required by law or to protect our rights, property, or safety, or
            the rights of others.
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">
          4. Data Security
        </h3>
        <p className="text-gray-600">
          We implement reasonable security measures to protect your personal
          data. However, no method of data transmission over the internet or
          storage is completely secure. We strive to protect your personal
          information, but we cannot guarantee absolute security.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">5. Your Rights</h3>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            <strong>Access:</strong> You can request access to the personal data
            we hold about you.
          </li>
          <li className="text-gray-600">
            <strong>Correction:</strong> You can request corrections to any
            inaccurate or incomplete information.
          </li>
          <li className="text-gray-600">
            <strong>Deletion:</strong> You can request that we delete your
            personal information, subject to legal and contractual obligations.
          </li>
        </ul>
        <p className="text-gray-600">
          To exercise these rights, please contact us using the details below.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">6. Cookies</h3>
        <p className="text-gray-600">
          Our website uses cookies to enhance your browsing experience and
          analyze website usage. You can manage cookie preferences through your
          browser settings. Please note that some parts of the website may not
          function as intended if cookies are disabled.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          7. Third-Party Links
        </h3>
        <p className="text-gray-600">
          Our website may contain links to external websites not operated by us.
          We are not responsible for the privacy practices or content of these
          third-party sites. We encourage you to review their privacy policies
          before providing any personal information.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          8. Children’s Privacy
        </h3>
        <p className="text-gray-600">
          Our services are not intended for children under the age of 18. We do
          not knowingly collect personal information from children. If we become
          aware that we have inadvertently collected such data, we will take
          steps to delete it.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          9. Changes to this Privacy Policy
        </h3>
        <p className="text-gray-600">
          We may update this Privacy Policy from time to time. Any changes will
          be posted on this page with an updated effective date. We encourage
          you to review this policy periodically to stay informed about how we
          are protecting your information.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">10. Contact Us</h3>
        <p className="text-gray-600">
          If you have any questions or concerns about this Privacy Policy,
          please contact us:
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
            <p className="text-gray-600">{contactinfo.phone_number}</p>
          </a>
        )}
      </section>
    </div>
  );
}
