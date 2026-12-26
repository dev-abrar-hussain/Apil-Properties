import Image from "next/image";
import Link from "next/link";
// import Script from "next/script";
import TwitterIcon from "./icons/TwitterIcon";
import LinkedinIcon from "./icons/LinkedinIcon";

interface AuthorData {
  name: string;
  imageUrl: string;
  bio: string;
  authorPageUrl: string;
  socialLinks: {
    twitter: string;
    linkedin: string;
  };
}

const AuthorBox = ({ data }: { data: AuthorData }) => {
  // const schema = {
  //   "@context": "https://schema.org",
  //   "@type": "Person",
  //   name: data.name,
  //   url: data.authorPageUrl,
  //   image: data.imageUrl,
  //   sameAs: [data.socialLinks.twitter, data.socialLinks.linkedin],
  //   description: data.bio,
  // };

  return (
    <div className="mt-12 p-6 bg-[#F9F9F9] rounded-2xl">
      {/* JSON-LD Schema */}
      {/* <Script
        id={`author-schema-${data.name.replace(/\s+/g, "-")}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      /> */}

      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
        {/* Author Image */}
        <div className="flex-shrink-0">
          <Image
            src={data.imageUrl}
            alt={data.name}
            width={96}
            height={96}
            className="rounded-full object-cover"
          />
        </div>

        {/* Author Details */}
        <div className="text-center sm:text-right">
          <p className="text-sm font-semibold text-gray-500">بقلم</p>
          <h3 className="text-2xl font-bold text-black mt-1">
            <Link
              href={data.authorPageUrl}
              className="hover:text-secondary transition-colors"
            >
              {data.name}
            </Link>
          </h3>
          <p className="mt-2 text-base text-gray-600">{data.bio}</p>

          {/* Social Links */}
          <div className="mt-4 flex justify-center sm:justify-start space-x-4">
            <a
              href={data.socialLinks.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-900"
            >
              <TwitterIcon className="h-5 w-5" />
            </a>
            <a
              href={data.socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-900"
            >
              <LinkedinIcon className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthorBox;
