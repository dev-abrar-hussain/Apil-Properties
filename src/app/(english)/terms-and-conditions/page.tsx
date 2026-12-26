import { Fetch } from "@/utils/fetch";
import type { IContactUs, IContactUsResponse } from "@/types/contactUs";

export const metadata = {
  title: "Terms & Conditions | APIL Properties",
  description: "Review the terms and conditions governing the use of the APIL Properties website, services, content, and real estate information in Dubai.",  
  keywords: "Terms & Conditions, APIL Properties, Dubai real estate, real estate website" ,
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/terms-and-conditions`,
    languages: {
      en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/terms-and-conditions`,
      ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/terms-and-conditions`,
      'x-default': `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/terms-and-conditions`,
    },
  },
};

export default async function TermsAndConditions() {
  const response = await Fetch<IContactUsResponse>("contact-us");
  const contactinfo: IContactUs = response?.data[0];

  return (
    <div className="custom-container mx-auto p-6">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">
          Terms and Conditions
        </h1>
      </header>

      <section className="space-y-6">
        {/* <h2 className="text-xl font-semibold text-gray-700">Effective Date: [Insert Date]</h2> */}
        <p className="text-gray-600">
          Welcome to APIL Properties. By accessing and using our website (the
          “Site”), you agree to comply with and be legally bound by the terms
          and conditions outlined below. If you do not agree to these terms,
          please do not use our Site.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          1. Use of the Website
        </h3>
        <p className="text-gray-600">
          You agree to use APIL Properties website only for lawful purposes and
          in a manner that does not infringe the rights of, restrict, or inhibit
          anyone else&apos;s use of the Site. Prohibited behavior includes
          transmitting offensive or illegal content or disrupting the normal
          flow of communication on the platform.
        </p>
        <p className="text-gray-600">
          We reserve the right to restrict or terminate your access to the
          website if we believe you are using it inappropriately or in breach of
          these terms.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          2. Intellectual Property
        </h3>
        <p className="text-gray-600">
          All content on this Site—including but not limited to text, images,
          videos, graphics, logos, design elements, and code—is the property of
          APIL Properties or its licensors. This content is protected by
          international copyright, trademark, and intellectual property laws.
        </p>
        <p className="text-gray-600">
          You may view, download, or print portions of the content for personal,
          non-commercial use only. Reproduction, distribution, or modification
          of any material without express written consent from APIL Properties
          is strictly prohibited.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          3. Property Listings and Accuracy
        </h3>
        <p className="text-gray-600">
          While we strive to ensure that all property listings and related
          information on our Site are accurate, complete, and up to date, we do
          not warrant the accuracy or reliability of this information.
        </p>
        <p className="text-gray-600">
          Property prices, availability, payment plans, and specifications are
          subject to change without notice.
        </p>
        <p className="text-gray-600">
          APIL Properties does not accept liability for any loss or damage
          resulting from reliance on information posted on this Site.
        </p>
        <p className="text-gray-600">
          Users are encouraged to verify all property-related details with our
          consultants before making any purchase or investment decision.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          4. User Responsibilities
        </h3>
        <p className="text-gray-600">
          You agree to provide true, accurate, and current information if you
          submit inquiries or register with us. You are solely responsible for
          maintaining the confidentiality of your account and for any activities
          conducted under it.
        </p>
        <p className="text-gray-600">You also agree not to:</p>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">
            Use the website for any fraudulent or unlawful activity.
          </li>
          <li className="text-gray-600">
            Attempt to gain unauthorized access to any section of the Site.
          </li>
          <li className="text-gray-600">
            Interfere with the operation of the Site, including hacking or
            transmitting viruses.
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">
          5. Third-Party Links
        </h3>
        <p className="text-gray-600">
          Our website may contain links to external websites operated by third
          parties. These links are provided for your convenience and do not
          signify endorsement. APIL Properties is not responsible for the
          content, security, or practices of any third-party sites.
        </p>
        <p className="text-gray-600">
          Accessing third-party links is entirely at your own risk, and we
          encourage you to read their respective terms and privacy policies.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          6. Limitation of Liability
        </h3>
        <p className="text-gray-600">
          APIL Properties and its affiliates shall not be held liable for any
          direct, indirect, incidental, special, or consequential damages
          arising out of or in connection with your use of the Site.
        </p>
        <p className="text-gray-600">This includes, but is not limited to:</p>
        <ul className="list-disc pl-6 space-y-3">
          <li className="text-gray-600">Loss of profits or revenue</li>
          <li className="text-gray-600">Errors or omissions in content</li>
          <li className="text-gray-600">
            Inaccessibility or downtime of the Site
          </li>
          <li className="text-gray-600">
            Any reliance placed on property listings or information on this
            platform
          </li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700">7. Indemnity</h3>
        <p className="text-gray-600">
          You agree to indemnify and hold harmless APIL Properties, its
          directors, employees, and affiliates from any claims, liabilities,
          damages, losses, or expenses—including legal fees—arising from your
          use of the Site or your breach of these Terms and Conditions.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          8. Changes to Terms
        </h3>
        <p className="text-gray-600">
          We reserve the right to update or modify these Terms and Conditions at
          any time without prior notice. Any changes will be posted on this
          page, and continued use of the Site will constitute acceptance of
          those changes.
        </p>
        <p className="text-gray-600">
          We recommend that you revisit this page periodically to stay informed
          of any updates.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          9. Governing Law and Jurisdiction
        </h3>
        <p className="text-gray-600">
          These Terms and Conditions are governed by and construed in accordance
          with the laws of the United Arab Emirates. Any disputes arising out of
          or related to these terms will be subject to the exclusive
          jurisdiction of the courts of the UAE.
        </p>

        <h3 className="text-lg font-semibold text-gray-700">
          10. Contact Information
        </h3>
        <p className="text-gray-600">
          If you have any questions or concerns about these Terms, please
          contact us at:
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
          <p className="text-gray-600">{contactinfo.phone_number}</p>
        </a>

        <p className="text-gray-600">
          By using this website, you confirm that you have read, understood, and
          agreed to be bound by these Terms and Conditions.
        </p>
      </section>
    </div>
  );
}
