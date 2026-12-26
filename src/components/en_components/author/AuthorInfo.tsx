import Image from 'next/image';

// Icons ko direct yahan import kar lein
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
              alt="Adil Raza Khan"
              width={200}
              height={200}
              className="rounded-full object-cover border-4 border-white shadow-lg"
            />
          </div>

          <div className="text-center md:text-left">
            <p className="text-base font-semibold text-secondary">About the Author</p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-black mt-1">
              Adil Khan
            </h1>
            <p className="mt-4 text-lg text-gray-600 leading-relaxed">
              Adil Raza Khan is an international real estate expert with over 13 years of experience in the global property market. As Chairman of APIL Properties, he specializes in residential, commercial, off-plan, resale, and investment properties across leading real estate markets. His expertise includes property investment strategies, ROI analysis, and Golden Visa opportunities. Adil has helped hundreds of buyers and investors make informed decisions and regularly shares expert guides, market insights, and investment advice, earning recognition as a trusted voice in international real estate.
            </p>

            {/* Social Links */}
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

        {/* Stats Section */}
        <div className="mt-16 border-t border-gray-200 pt-10">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            <div>
              <dt className="text-4xl font-bold text-primary">500+</dt>
              <dd className="mt-1 text-sm font-medium text-gray-500">guided investors</dd>
            </div>
            <div>
              <dt className="text-4xl font-bold text-primary">13</dt>
              <dd className="mt-1 text-sm font-medium text-gray-500">Years of Experience</dd>
            </div>
            <div>
              <dt className="text-4xl font-bold text-primary">17K</dt>
              <dd className="mt-1 text-sm font-medium text-gray-500">Followers</dd>
            </div>
            <div>
              <dt className="text-4xl font-bold text-primary">250+</dt>
              <dd className="mt-1 text-sm font-medium text-gray-500">Articles Written</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};

export default AuthorInfo;
