import Image from "next/image";

// Define props interface
interface ProjectDetailsProps {
  propertyData: {
    id: string | number | null;
    permit_number: string | null;
    property_type: string | null;
    status: string | null;
    city: string | null;
    name: string | null;
    added_on_date: string | null;
    permit_qr: string | null;
    dld_enabled: boolean;
  };
  title: string;
}

export default function ProjectDetails({
  propertyData,
  title,
}: ProjectDetailsProps) {
  if (!propertyData) {
    return <p>No project details available.</p>;
  }
  const cdnBaseUrl = "https://d2vz8s9a2x55ru.cloudfront.net/";

  return (
    <>
      <div className="border-t py-10">
        <h2 className="text-[22px] leading-[28px] font-black text-black pb-3">
          Project Details of {title}:
        </h2>
        <div className="flex flex-wrap justify-between items-center">
          {/* Left Table Section */}
          <div className="w-full lg:w-2/3 mb-6 lg:mb-0">
            <table className="w-full text-sm sm:text-base text-[#333333]">
              <tbody>
                <tr>
                  <td>Unit Reference</td>
                  <td className="pl-4 sm:pl-6 py-2">
                    :{" "}
                    <strong className="text-black pl-4 sm:pl-6">
                      {propertyData.id || "N/A"}
                    </strong>
                  </td>
                </tr>
                {propertyData.permit_number && (
                  <tr>
                    <td>Permit Number</td>
                    <td className="pl-4 sm:pl-6 py-2">
                      :{" "}
                      <strong className="text-black pl-4 sm:pl-6">
                        {propertyData.permit_number}
                      </strong>
                    </td>
                  </tr>
                )}
                <tr>
                  <td>Purpose</td>
                  <td className="pl-4 sm:pl-6 py-2">
                    :{" "}
                    <strong className="text-black pl-4 sm:pl-6">
                      {propertyData.property_type || "N/A"}
                    </strong>
                  </td>
                </tr>
                <tr>
                  <td>Status</td>
                  <td className="pl-4 sm:pl-6 py-2">
                    :{" "}
                    <strong className="text-black pl-4 sm:pl-6">
                      {propertyData.status || "N/A"}
                    </strong>
                  </td>
                </tr>
                <tr>
                  <td>Emirate</td>
                  <td className="pl-4 sm:pl-6 py-2">
                    :{" "}
                    <strong className="text-black pl-4 sm:pl-6">
                      {propertyData.city || "N/A"}
                    </strong>
                  </td>
                </tr>
                <tr>
                  <td>Property Name</td>
                  <td className="pl-4 sm:pl-6 py-2">
                    :{" "}
                    <strong className="text-black pl-4 sm:pl-6">
                      {propertyData.name || "N/A"}
                    </strong>
                  </td>
                </tr>
                <tr>
                  <td>Added On</td>
                  <td className="pl-4 sm:pl-6 py-2">
                    :{" "}
                    <strong className="text-black pl-4 sm:pl-6">
                      {propertyData.added_on_date || "N/A"}
                    </strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Right Image Section */}
          {propertyData.dld_enabled === true && (
            <div className="w-full lg:w-1/3 flex justify-center lg:justify-end pr-0 lg:pr-20">
              <div className="bg-[#F6F9FF] rounded-md p-4 sm:p-[15px] text-center items-center w-40 sm:w-40">
                <Image
                  src={
                    propertyData?.permit_qr
                      ? cdnBaseUrl + propertyData.permit_qr
                      : "/assets/images/permit.png"
                  }
                  alt="permit image"
                  width={120}
                  height={120}
                  className="mx-auto"
                />
                <p className="text-sm sm:text-base text-black pt-2 sm:pt-[10px]">
                  Verified by DLD
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
