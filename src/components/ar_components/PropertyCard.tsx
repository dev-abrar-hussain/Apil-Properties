import ImageComponent from "./ui/ImageComponent";
import type { IProperty } from "@/types/property";
import Link from "next/link";
import BookLiveRequestForm from "./inquiry/BookLiveRequestForm";
import ButtonCta from "@/ar_components/inquiry/popups/ButtonCta";
import PropertyCardPrice from "./PropertyCardPrice";
import PropertyCardSize from "./PropertyCardSize";
import { formatArabicNumber } from "@/utils/arabicFormat";
import {
  isCommercialProperty,
  isLandProperty,
  isStudioBedroom,
} from "@/utils/propertyPurpose";

interface CardsProps {
  property: IProperty;
  currency?: string;
  unit?: string;
  exchangeRates?: { [key: string]: number };
}
const PropertyCard: React.FC<CardsProps> = ({
  property,
  currency: propCurrency,
  unit: propUnit,
  exchangeRates: propExchangeRates,
}) => {
  const image = property?.images;
  const isCommercial = isCommercialProperty(property);
  const isStudio = !isCommercial && isStudioBedroom(property?.bedroom);
  const isLand = isLandProperty(property);
  // Land shows only its size; hide the whole stats row when there is no size.
  const showStats = !isLand || Boolean(property?.size_sq_ft);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden w-[100%]">
      {/* Image Section */}

      <div className="relative">
        <Link href={`/ar/property-detail/${property?.slug}`}>
          {/* Slider Image */}
          {image && (
            <ImageComponent
              src={image[0]?.url}
          alt={image[0]?.alt || "صورة العقار"}
              width={390}
              height={260}
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              loading="lazy"
              quality={80}
              className="w-full h-[200px] object-cover"
            />
          )}

          {/* Tags */}
          <div className="absolute top-4 right-4 flex gap-x-2">
            <p className="bg-[#FF7811] text-white text-xs font-bold px-4 py-1 rounded-full w-auto h-[24px] text-center backdrop-blur-md bg-white/20 border border-white/20 shadow-lg">
              <span>{property?.category}</span>
            </p>
            {!isLand && (
            <p className="bg-[#11A8FF] text-white text-xs w-auto h-[24px] text-center font-bold px-2 py-1 rounded-full backdrop-blur-md bg-white/20 border border-white/20 shadow-lg">
              <span>
                {isCommercial
                  ? "Commercial"
                  : isStudio
                  ? "استوديو"
                  : property?.bedroom
                  ? property?.bedroom == "1" || property?.bedroom == "واحد"
                    ? "غرفة نوم واحدة"
                    : `${formatArabicNumber(property?.bedroom)} غرف نوم`
                  : "عند الطلب"}
              </span>
            </p>
            )}
          </div>
        </Link>

        {property["360_view"] && (
          <Link
            href={property["360_view"]}
            target="_blank"
            className="absolute top-2 left-2 bg-black bg-opacity-[0.5] p-2 rounded-full shadow"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="19.995"
              height="20.003"
              viewBox="0 0 19.995 20.003"
              className="size-4 md:w-[19.995px] md:h-[20.003px]"
            >
              <path
                id="_3D_View"
                data-name="3D View"
                d="M14.34,20A.345.345,0,0,1,14,19.66a.341.341,0,0,1,.344-.336h4.294a.68.68,0,0,0,.683-.679V14.34A.336.336,0,0,1,19.659,14,.332.332,0,0,1,20,14.34v4.305A1.357,1.357,0,0,1,18.634,20ZM1.361,20A1.356,1.356,0,0,1,0,18.645V14.34a.341.341,0,0,1,.682,0v4.305a.682.682,0,0,0,.68.679h4.3a.338.338,0,1,1,0,.675Zm9.134-9.64c.388-.2,6.224-3.247,6.445-3.357a1.1,1.1,0,0,1,.059.35v5.641a1.21,1.21,0,0,1-.689,1.07L10.8,16.882A1.182,1.182,0,0,1,10.5,17Zm-1.3,6.523L3.7,14.063a1.2,1.2,0,0,1-.7-1.07V7.353A1.1,1.1,0,0,1,3.055,7c.225.111,6.058,3.154,6.444,3.357V17A1.3,1.3,0,0,1,9.193,16.882ZM3,6.4c.066-.052,6.228-3.221,6.228-3.221a1.68,1.68,0,0,1,1.523,0S16.926,6.36,17,6.43c-.081.037-6.651,3.383-7.017,3.571ZM0,5.663V1.358A1.359,1.359,0,0,1,1.361,0h4.3a.339.339,0,0,1,0,.679h-4.3a.68.68,0,0,0-.68.679V5.663a.341.341,0,0,1-.682,0Zm19.316,0v-4.3a.682.682,0,0,0-.683-.686H14.34A.341.341,0,0,1,14,.343.348.348,0,0,1,14.34,0h4.294A1.356,1.356,0,0,1,20,1.361v4.3A.335.335,0,0,1,19.659,6,.339.339,0,0,1,19.316,5.663Z"
                fill="#fff"
              />
            </svg>
          </Link>
        )}
      </div>

      {/* Property Details */}
      <div className="p-6">
        <Link href={`/ar/property-detail/${property?.slug}`}>
          <PropertyCardPrice
            price={property?.price}
            currency={propCurrency}
            exchangeRates={propExchangeRates}
          />

          <h3 className="text-xl text-[#333333] font-medium truncate pt-3">
            {property?.name}
          </h3>

          <div className="text-base text-[#999999] flex items-center  py-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="24"
              viewBox="0 0 18 24"
            >
              <path
                id="Location_Mark_Small"
                data-name="Location Mark Small"
                d="M17,0A9.012,9.012,0,0,0,8,9c0,6.461,8.385,14.554,8.741,14.9a.371.371,0,0,0,.517,0C17.615,23.554,26,15.461,26,9A9.012,9.012,0,0,0,17,0Zm0,13.125A4.125,4.125,0,1,1,21.125,9,4.125,4.125,0,0,1,17,13.125Z"
                transform="translate(-8)"
                fill="#999"
              />
            </svg>

            <div
              className="mx-[11px] truncate"
              dangerouslySetInnerHTML={{
                __html: property?.address || "",
              }}
            />
          </div>
          {showStats && (
            <>
          <hr className="my-3" />
          <div className="flex justify-between text-sm text-gray-700">
            {!isLand && (
              <>
            <div className="flex flex-col items-start">
              <div className="flex min-h-7 items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="18"
                  viewBox="0 0 20 18"
                >
                  <path
                    id="Bed"
                    d="M16.826,6.454v-.48H3.173v.48A1.569,1.569,0,0,1,1.587,8,1.569,1.569,0,0,1,0,6.454V1.808a4.128,4.128,0,0,1,1.2-2.9V-7.3A2.741,2.741,0,0,1,3.969-10H15.951a2.742,2.742,0,0,1,2.774,2.7v6.125A4.134,4.134,0,0,1,20,1.808V6.454a1.587,1.587,0,0,1-3.173,0Zm.781,0a.806.806,0,0,0,1.611,0v-.48H17.608Zm-16.826,0a.8.8,0,0,0,.806.785.8.8,0,0,0,.805-.785v-.48H.781Zm0-1.241H19.219V3.7H15.3a.381.381,0,1,1,0-.761h3.918V1.808A3.489,3.489,0,0,0,15.69-1.63H4.31A3.489,3.489,0,0,0,.781,1.808v1.13H11.395a.381.381,0,1,1,0,.761H.781ZM1.977-7.3v5.576a4.329,4.329,0,0,1,.841-.41V-3.4A2.065,2.065,0,0,1,4.907-5.433H8.3a2.1,2.1,0,0,1,1.7.852,2.1,2.1,0,0,1,1.7-.852h3.4A2.065,2.065,0,0,1,17.182-3.4v1.265a4.334,4.334,0,0,1,.76.361V-7.3a1.968,1.968,0,0,0-1.992-1.941H3.969A1.969,1.969,0,0,0,1.977-7.3Zm8.413,3.9v1.007h5.3a4.512,4.512,0,0,1,.711.057V-3.4a1.293,1.293,0,0,0-1.308-1.274H11.7A1.293,1.293,0,0,0,10.391-3.4ZM3.6-3.4v1.063a4.512,4.512,0,0,1,.711-.057h5.3V-3.4A1.293,1.293,0,0,0,8.3-4.672h-3.4A1.293,1.293,0,0,0,3.6-3.4ZM12.97,3.318a.381.381,0,1,1,.381.381A.381.381,0,0,1,12.97,3.318Z"
                    transform="translate(0 10)"
                    fill="#999"
                  />
                </svg>
                <span
                  className={`font-bold mr-2 ${
                    isCommercial || isStudio
                      ? "text-[15px] whitespace-nowrap"
                      : property?.bedroom && String(property.bedroom).length <= 3
                        ? "text-[21px]"
                        : "text-[13px] truncate max-w-[100px]"
                  }`}
                >
                  {isCommercial
                    ? "Commercial"
                    : isStudio
                      ? "استوديو"
                      : property?.bedroom
                        ? formatArabicNumber(property.bedroom)
                        : "عند الطلب"}
                </span>
              </div>
              <span className="text-xs text-gray-500 mt-1">
                {isCommercial ? "Commercial" : "غرف نوم"}
              </span>
            </div>
            <div className="flex flex-col items-start">
              <div className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="18"
                  viewBox="0 0 16 18"
                >
                  <path
                    id="Bathroom"
                    d="M.458,18A.449.449,0,0,1,0,17.561V16.239A.449.449,0,0,1,.458,15.8H3.183a.263.263,0,1,1,0,.526H.549v1.147h14.9V16.326h-11a.263.263,0,1,1,0-.526h7.019V11.753h-.392a.449.449,0,0,1-.458-.439V8.606a.449.449,0,0,1,.458-.44h.392V.527H4.407v.528A1.873,1.873,0,0,1,6.045,2.75h.167a.449.449,0,0,1,.458.439v.649a.449.449,0,0,1-.458.439H2.053a.45.45,0,0,1-.458-.439V3.19a.45.45,0,0,1,.458-.439H2.22A1.873,1.873,0,0,1,3.858,1.056V.439A.449.449,0,0,1,4.316,0h9.655a.449.449,0,0,1,.457.439V12.955a.275.275,0,0,1-.549,0V.527H12.015V15.8H13.88V14.238a.275.275,0,0,1,.549,0V15.8h1.113a.45.45,0,0,1,.458.439v1.322a.45.45,0,0,1-.458.439Zm10.708-6.774h.3V8.693h-.3ZM2.145,3.75H6.121V3.278H5.268a.264.264,0,1,1,0-.527h.227A1.348,1.348,0,0,0,4.133,1.564,1.348,1.348,0,0,0,2.771,2.75H3.948a.264.264,0,1,1,0,.527h-1.8ZM5.351,13.964v-.333a.264.264,0,1,1,.527,0v.333a.264.264,0,1,1-.527,0Zm-1.484,0v-.333a.264.264,0,1,1,.527,0v.333a.264.264,0,1,1-.527,0Zm-1.483,0v-.333a.264.264,0,1,1,.527,0v.333a.264.264,0,1,1-.527,0Zm3.709-1.5v-.333a.264.264,0,0,1,.527,0v.333a.264.264,0,1,1-.527,0Zm-1.483,0v-.333a.264.264,0,0,1,.527,0v.333a.264.264,0,1,1-.527,0Zm-1.484,0v-.333a.264.264,0,0,1,.527,0v.333a.264.264,0,1,1-.527,0Zm-1.484,0v-.333a.264.264,0,0,1,.527,0v.333a.264.264,0,1,1-.527,0Zm5.194-1.516v-.333a.264.264,0,1,1,.527,0v.333a.264.264,0,0,1-.527,0Zm-1.484,0v-.333a.264.264,0,1,1,.527,0v.333a.264.264,0,0,1-.527,0Zm-1.484,0v-.333a.264.264,0,1,1,.527,0v.333a.264.264,0,0,1-.527,0Zm-1.483,0v-.333a.264.264,0,1,1,.527,0v.333a.264.264,0,0,1-.527,0Zm-1.484,0v-.333a.264.264,0,1,1,.527,0v.333a.264.264,0,0,1-.527,0ZM6.092,9.648V9.315a.264.264,0,1,1,.527,0v.333a.264.264,0,1,1-.527,0Zm-1.483,0V9.315a.264.264,0,1,1,.527,0v.333a.264.264,0,1,1-.527,0Zm-1.484,0V9.315a.264.264,0,1,1,.527,0v.333a.264.264,0,1,1-.527,0Zm-1.484,0V9.315a.264.264,0,1,1,.527,0v.333a.264.264,0,1,1-.527,0Zm5.194-1.48V7.836a.264.264,0,0,1,.527,0v.332a.264.264,0,1,1-.527,0Zm-1.484,0V7.836a.264.264,0,0,1,.527,0v.332a.264.264,0,1,1-.527,0Zm-1.484,0V7.836a.264.264,0,0,1,.527,0v.332a.264.264,0,1,1-.527,0Zm-1.483,0V7.836a.264.264,0,0,1,.527,0v.332a.264.264,0,1,1-.527,0ZM.9,8.168V7.836a.264.264,0,0,1,.527,0v.332a.264.264,0,1,1-.527,0ZM6.092,6.874V6.542a.264.264,0,0,1,.527,0v.332a.264.264,0,0,1-.527,0Zm-1.483,0V6.542a.264.264,0,0,1,.527,0v.332a.264.264,0,0,1-.527,0Zm-1.484,0V6.542a.264.264,0,0,1,.527,0v.332a.264.264,0,0,1-.527,0Zm-1.484,0V6.542a.264.264,0,0,1,.527,0v.332a.264.264,0,0,1-.527,0ZM6.835,5.4V5.063a.264.264,0,0,1,.527,0V5.4a.264.264,0,0,1-.527,0Zm-1.484,0V5.063a.264.264,0,0,1,.527,0V5.4a.264.264,0,0,1-.527,0Zm-1.484,0V5.063a.264.264,0,0,1,.527,0V5.4a.264.264,0,0,1-.527,0Zm-1.483,0V5.063a.264.264,0,0,1,.527,0V5.4a.264.264,0,0,1-.527,0ZM.9,5.4V5.063a.264.264,0,0,1,.527,0V5.4A.264.264,0,0,1,.9,5.4Z"
                    fill="#999"
                  />
                </svg>
                <span className={property?.no_of_bathroom ? "font-bold mr-2 text-[21px]" : "font-bold mr-2 text-[13px] whitespace-nowrap"}>
                  {property?.no_of_bathroom
                    ? formatArabicNumber(property.no_of_bathroom)
                    : "عند الطلب"}
                </span>
              </div>
              <span className="text-xs text-gray-500 mt-1">حمامات</span>
            </div>
              </>
            )}
            <PropertyCardSize
              size_sq_ft={property?.size_sq_ft}
              unit={propUnit}
            />
          </div>
            </>
          )}
        </Link>
        {/* devider */}
        <hr className="my-3" />
        {/* Agent Info */}
        <div className="flex items-center">
          <ImageComponent
            src={property?.agent?.image}
            alt="الوسيط العقاري"
            className="w-10 h-10 rounded-lg"
            width={50}
            height={50}
            loading="lazy"
            quality={75}
          />
          <div className="mr-3 flex-1">
            <p className="text-sm font-medium">الوسيط العقاري</p>
            <Link href={`/ar/${(property as any)?.country?.slug || "uae"}/contact`}>
              <p className="text-sm text-gray-700 font-bold">
                {property?.agent?.name}
              </p>
            </Link>
          </div>
          {/* Contact Icons */}
          <div className="flex gap-x-2">
            <a
              href={`tel:${property?.agent?.phone_number}`}
              aria-label={`اتصل بـ ${property?.agent?.name || "الوسيط العقاري"}`}
              className="w-8 h-8 bg-white text-white rounded-full flex items-center justify-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 32 32"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  id="Call"
                  d="M27.312,4.684A16,16,0,1,0,32,16,16,16,0,0,0,27.312,4.684Zm-3.081,17.6,0,0v-.005l-.811.805a4.267,4.267,0,0,1-4.027,1.152A14.177,14.177,0,0,1,15.274,22.4a19.023,19.023,0,0,1-3.248-2.619A19.169,19.169,0,0,1,9.6,16.834a14.932,14.932,0,0,1-1.824-3.691A4.267,4.267,0,0,1,8.842,8.786l.949-.949a.677.677,0,0,1,.958,0l0,0,3,3a.677.677,0,0,1,0,.958l0,0-1.76,1.76a1.435,1.435,0,0,0-.149,1.867,20.584,20.584,0,0,0,2.107,2.459A20.457,20.457,0,0,0,16.72,20.21a1.445,1.445,0,0,0,1.845-.16l1.7-1.728a.677.677,0,0,1,.958,0l0,0,3,3.008A.677.677,0,0,1,24.231,22.287Z"
                  transform="translate(0 0)"
                  fill="#30d576"
                />
              </svg>
            </a>
            <a
              href={`mailto:${property?.agent?.email}`}
              aria-label={`راسل ${property?.agent?.name || "الوسيط العقاري"} عبر البريد الإلكتروني`}
              className="w-8 h-8 bg-white text-white rounded-full flex items-center justify-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 32 32"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  id="البريد الإلكتروني"
                  d="M16,22A15.9,15.9,0,0,1,4.686,17.314,15.9,15.9,0,0,1,0,6,15.9,15.9,0,0,1,4.686-5.314a16,16,0,0,1,22.628,0A15.9,15.9,0,0,1,32,6a15.9,15.9,0,0,1-4.687,11.314A15.9,15.9,0,0,1,16,22ZM7.3,1.347v9.586A1.508,1.508,0,0,0,8.8,12.44H23.2A1.508,1.508,0,0,0,24.7,10.933V1.347L17.865,6.195a3.229,3.229,0,0,1-3.73,0ZM8.8-.44A1.505,1.505,0,0,0,7.561.216l7.2,5.1a2.152,2.152,0,0,0,2.486,0l7.195-5.1A1.5,1.5,0,0,0,23.2-.44Z"
                  transform="translate(0 10)"
                  fill="#113564"
                />
              </svg>
            </a>
          </div>
        </div>
        <hr className="my-3" />
        {/* CTA buttons */}
        <div className="flex flex-wrap sm:flex-nowrap justify-between items-center gap-[2px]">
          <BookLiveRequestForm
            property_id={property?.id}
            property_name={property?.name || ""}
            btn_text="احجز مشاهدة مباشرة"
          />
          <div className="">
            <ButtonCta
              btn_text="عرض المخطط"
              form_title="احصل على المخططات والبروشورات كاملة فوراً"
              source={`معرف العقار : ${property.id}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
export default PropertyCard;
