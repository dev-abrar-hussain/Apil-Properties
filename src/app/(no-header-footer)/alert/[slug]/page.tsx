import Image from "next/image";
import Link from "next/link";

interface AlertLogAlert {
  id: number;
  name: string;
  type: string;
  frequency: string;
}

interface AlertLogCommunityArea {
  id: number;
  name: string;
}

interface AlertLogProperty {
  id: number;
  slug: string;
  name: string;
  price: number;
  last_price: number | null;
  size_sq_ft: number;
  address: string;
  image: string;
  image_alt: string;
}

interface AlertLogData {
  alert: AlertLogAlert;
  community_area: AlertLogCommunityArea;
  properties: AlertLogProperty[];
}

interface AlertLogPageProps {
  params: Promise<{ slug: string }>;
}

function formatPrice(price: number): string {
  return price.toLocaleString("en-US");
}

export default async function AlertLogPage({ params }: AlertLogPageProps) {
  const { slug } = await params;

  let data: AlertLogData | null = null;
  let error: string | null = null;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/alert-log/${slug}`,
      { cache: "no-store" },
    );

    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }

    data = (await res.json()) as AlertLogData;
  } catch {
    error = "Failed to load alert data. Please try again later.";
  }

  if (error || !data) {
    return (
      <main className="min-h-screen flex justify-center items-center bg-[#f4f4f4]">
        <div className="w-full max-w-xl p-10 text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-lg text-gray-600 mb-8">{error}</p>
          <Link
            href="/"
            className="inline-block px-6 py-2 bg-[#C2A349] text-white rounded-lg hover:bg-[#a8883a] transition-colors"
          >
            Go back to Home
          </Link>
        </div>
      </main>
    );
  }

  const { alert, community_area, properties } = data;
  const isPriceDrop = alert.type === "drop_price";
  const currentYear = new Date().getFullYear();
  const imgBase =
    process.env.NEXT_PUBLIC_IMG_URL ?? "https://d2vz8s9a2x55ru.cloudfront.net";

  return (
    <main className="min-h-screen bg-[#f4f4f4] py-10 px-4">
      <div className="max-w-[700px] mx-auto bg-white rounded-[10px] overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
        {/* Header */}
        <div className="px-5 py-5 text-center bg-white border-b border-[#eee]">
          <Link href="/">
            <Image
              src="https://www.apilproperties.com/_next/image?url=%2Fassets%2Fimages%2Fapil-logo.png&w=256&q=75"
              alt="Apil Properties Logo"
              width={180}
              height={60}
              className="mx-auto"
              unoptimized
            />
          </Link>
        </div>

        {/* Body */}
        <div className="px-5 py-[30px] text-[#333]">
          <h1 className="text-2xl font-bold mb-1">Hi {alert.name},</h1>
          <h3 className="text-[#C2A349] font-semibold text-lg mb-5">
            {isPriceDrop ? "Price Drop Alert" : "New Property Alert"}
          </h3>

          <p className="text-sm text-[#555] mb-6">
            Here are the latest properties in{" "}
            <strong>{community_area?.name ?? "your selected area"}</strong>{" "}
            {isPriceDrop ? "that had a price drop" : "that were just added"}.
          </p>

          {/* Property Cards */}
          {properties.map((property) => (
            <div
              key={property.id}
              className="flex flex-col sm:flex-row border border-[#eee] rounded-lg overflow-hidden mb-5 bg-[#fafafa]"
            >
              {/* Property Image */}
              {property.image && (
                <div className="relative w-full sm:w-[40%] h-[200px] flex-shrink-0">
                  <Image
                    src={`${imgBase}/${property.image}`}
                    alt={property.image_alt || property.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}

              {/* Property Details */}
              <div className="flex flex-col justify-between p-4 w-full sm:w-[60%]">
                <div>
                  <h3 className="text-[18px] font-semibold m-0 mb-2">
                    <Link
                      href={`/property-detail/${property.slug}`}
                      className="text-[#C2A349] hover:underline"
                    >
                      {property.name}
                    </Link>
                  </h3>

                  <p className="text-sm text-[#555] my-1">
                    <strong>Price:</strong>{" "}
                    {isPriceDrop &&
                    property.last_price &&
                    property.last_price !== property.price ? (
                      <>
                        <span className="line-through text-red-500">
                          AED {formatPrice(property.last_price)}
                        </span>
                        <span className="text-green-600 font-bold ml-1">
                          AED {formatPrice(property.price)}
                        </span>
                      </>
                    ) : (
                      <span>AED {formatPrice(property.price)}</span>
                    )}
                  </p>

                  <p className="text-sm text-[#555] my-1">
                    <strong>Size:</strong> {property.size_sq_ft} sq.ft
                  </p>

                  <p className="text-sm text-[#555] my-1">
                    <strong>Location:</strong> {property.address}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {properties.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-6">
              No properties found for this alert.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="text-center py-5 text-xs text-[#777]">
          &copy; {currentYear} Apil Properties. All rights reserved.
        </div>
      </div>
    </main>
  );
}
