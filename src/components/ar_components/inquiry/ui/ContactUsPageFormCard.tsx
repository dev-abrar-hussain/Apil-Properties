import ImageComponent from "../../ui/ImageComponent";
import type { IContactUs } from "@/types/contactUs";
import QuotationRequestForm from "../QuotationRequestForm";
import t from "@/utils/translate";
import { formatArabicPhone } from "@/utils/arabicFormat";

interface ContactUsFormCardProps {
  source: string;
  contactUs: IContactUs;
}

const ContactUsPageFormCard = ({
  contactUs,
  source,
}: ContactUsFormCardProps) => {
  return (
    <div id="form" className=" md:absolute md:top-[90%] md:left-16 md:right-16 p-5 md:p-12 bg-[#0D183C] text-white rounded-[20px] shadow-lg mx-0 my-8 md:my-0 md:mx-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Contact Details Column */}
        <div className="space-y-4">
          <h1 className="text-[24px] sm:text-[28px] md:text-[36px] text-white leading-[30px] sm:leading-[36px] md:leading-[44px] font-bold text-right w-full md:w-[75%]">
            {contactUs?.title || t("contact.form_title")}
          </h1>
          <div
            className="text-right mb-6 text-lg"
            dangerouslySetInnerHTML={{
              __html: contactUs?.description || "",
            }}
          ></div>
          {/* email */}
          <div className="space-y-2 flex items-center gap-4">
            <div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="26"
                height="26"
                viewBox="0 0 26 26"
              >
                <path
                  id="Email_Grey"
                  data-name="Email Grey"
                  d="M26.855,12.106a13,13,0,1,0-14.6,14.687A13.546,13.546,0,0,0,14,26.905a12.887,12.887,0,0,0,6.682-1.853.865.865,0,1,0-.893-1.478,11.223,11.223,0,1,1,4.727-5.641,1.862,1.862,0,0,1-3.6-.656V7.9a.866.866,0,0,0-1.732,0V9.39a6.916,6.916,0,1,0,.173,8.92,3.585,3.585,0,0,0,6.782.237,13.1,13.1,0,0,0,.713-6.441ZM13.99,19.13a5.184,5.184,0,1,1,5.2-5.184A5.19,5.19,0,0,1,13.99,19.13Z"
                  transform="translate(-0.983 -0.905)"
                  fill="#7487c3"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm text-white">
                {t("contact.form_email_label")}
              </p>
              <p className="text-base text-[#61B6F6]">
                <a href={`mailto:${contactUs.email}`}>{contactUs.email}</a>
              </p>
            </div>
          </div>
          {/* phone */}
          <div className="space-y-2 flex items-center gap-4">
            <div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="26"
                height="26"
                viewBox="0 0 26 26"
              >
                <path
                  id="Call_Grey"
                  data-name="Call Grey"
                  d="M18.377,15.989a13.426,13.426,0,0,1-4.836-1.427A25.852,25.852,0,0,1,4.93,7.829a23.613,23.613,0,0,1-4.2-7,9.6,9.6,0,0,1-.7-4.071A4.012,4.012,0,0,1,1.215-5.8L3.083-7.679l.011-.011A2.694,2.694,0,0,1,4.963-8.5,2.6,2.6,0,0,1,6.8-7.689c.357.329.7.68,1.033,1.021.165.175.341.351.511.521l1.5,1.5a2.516,2.516,0,0,1,0,3.8c-.154.154-.308.313-.462.466C8.98.026,8.563.454,8.112.865A11.107,11.107,0,0,0,9.6,3.2a18.849,18.849,0,0,0,4.523,4.116c.159.1.346.192.544.291.137.072.28.143.423.22L16.822,6.1a2.65,2.65,0,0,1,1.88-.845,2.562,2.562,0,0,1,1.857.851L23.576,9.13a2.633,2.633,0,0,1,.847,1.882,2.736,2.736,0,0,1-.83,1.9c-.236.247-.478.483-.714.708a12.486,12.486,0,0,0-.962.993c-.006.011-.016.016-.022.028A4.145,4.145,0,0,1,18.724,16C18.614,16,18.493,15.994,18.377,15.989ZM4.138-6.625,2.265-4.754a2.518,2.518,0,0,0-.759,1.63A7.836,7.836,0,0,0,2.122.311,22.284,22.284,0,0,0,6.079,6.891a24.4,24.4,0,0,0,8.111,6.343,11.939,11.939,0,0,0,4.286,1.284c.082.005.171.005.253.005a2.649,2.649,0,0,0,2.066-.873,14.513,14.513,0,0,1,1.061-1.1c.236-.23.456-.439.67-.669a1.084,1.084,0,0,0-.006-1.718L19.493,7.143l-.011-.011a1.121,1.121,0,0,0-.792-.4,1.243,1.243,0,0,0-.83.411L15.981,9.02a1.174,1.174,0,0,1-.835.379,1.193,1.193,0,0,1-.544-.137c-.022-.011-.044-.027-.066-.038-.159-.1-.346-.192-.544-.291a7.556,7.556,0,0,1-.676-.368A20.161,20.161,0,0,1,8.436,4.13l-.006-.005A12.019,12.019,0,0,1,6.656,1.233c-.006-.016-.011-.033-.016-.049A1.118,1.118,0,0,1,6.925-.062c.006-.011.016-.016.027-.027.478-.428.918-.867,1.38-1.339.159-.154.313-.313.473-.472a1.047,1.047,0,0,0,0-1.7L7.3-5.1c-.176-.181-.352-.357-.522-.532-.335-.346-.654-.67-.989-.982L5.776-6.63a1.175,1.175,0,0,0-.8-.384A1.251,1.251,0,0,0,4.138-6.625Zm18.388,18.51,0,0S22.523,11.885,22.527,11.885ZM19.812,1.936A6.994,6.994,0,0,0,17.845-1.85a6.974,6.974,0,0,0-3.792-1.965.733.733,0,0,1-.6-.856.746.746,0,0,1,.857-.6,8.546,8.546,0,0,1,6.969,6.958.742.742,0,0,1-.61.856.948.948,0,0,1-.126.011A.736.736,0,0,1,19.812,1.936Zm4.715-.225A12.568,12.568,0,0,0,14.273-8.529a.745.745,0,0,1-.61-.856.739.739,0,0,1,.852-.6A14.071,14.071,0,0,1,25.989,1.469a.727.727,0,0,1-.6.845,1.059,1.059,0,0,1-.126.011A.737.737,0,0,1,24.527,1.711Z"
                  transform="translate(0 10)"
                  fill="#7487c3"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm text-white">
                {t("contact.form_phone_label")}
              </p>
              <a href={`tel:${contactUs.phone_number}`}>
                <p className="text-base text-[#61B6F6]">
                  <span dir="ltr">{formatArabicPhone(contactUs.phone_number)}</span>
                </p>
              </a>
            </div>
          </div>
          {/* address */}
          <div className="space-y-2 flex items-center gap-4">
            <div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="26"
                height="26"
                viewBox="0 0 26 26"
              >
                <path
                  id="Location"
                  d="M25.432,15.951,19.309,12.5l-6.123,3.449a.379.379,0,0,1-.373,0L6.691,12.5.568,15.951a.381.381,0,0,1-.543-.467L3.833,5.451A.382.382,0,0,1,4,5.254L8.059,2.969,6.875,1.091A7.214,7.214,0,0,1,5.764-2.764,7.245,7.245,0,0,1,13-10a7.245,7.245,0,0,1,7.237,7.236,7.214,7.214,0,0,1-1.111,3.855L17.941,2.969,22,5.254a.386.386,0,0,1,.169.2l3.808,10.032a.38.38,0,0,1-.543.467ZM13.966,9.271a1.139,1.139,0,0,1-.585.468v5.228l5.5-3.1L17.228,4.1Zm-6.4-1.314a.382.382,0,0,1,.293.452L7.121,11.87l5.5,3.1V9.739a1.142,1.142,0,0,1-.585-.467L8.772,4.1l-.6,2.818a.382.382,0,0,1-.373.3.339.339,0,0,1-.079-.009.38.38,0,0,1-.293-.452l.618-2.91-3.55,2L1.111,14.771l5.243-2.954L7.112,8.25a.38.38,0,0,1,.452-.293Zm12.083,3.86,5.243,2.954L21.5,5.85l-3.55-2ZM6.525-2.764A6.453,6.453,0,0,0,7.52.685l0,0c.076.122,5.1,8.1,5.156,8.177a.38.38,0,0,0,.644,0l0,0c.087-.137,5.106-8.1,5.156-8.176a6.453,6.453,0,0,0,.994-3.449A6.482,6.482,0,0,0,13-9.239,6.482,6.482,0,0,0,6.525-2.764ZM10-3a3,3,0,0,1,3-3,3,3,0,0,1,3,3,3,3,0,0,1-3,3A3,3,0,0,1,10-3Z"
                  transform="translate(0 10)"
                  fill="#7487c3"
                />
              </svg>
            </div>
            <div className="w-2/3">
              <p className="text-sm text-white">
                {t("contact.location_map_label")}
              </p>
              <a
                href="https://www.google.com/maps/place/APIL+Properties-+Azur+Properties+Investment+Limited/@25.248996,55.3175951,17z/data=!3m1!5s0x3e5f5d298ce4addf:0xb687dcf878878118!4m6!3m5!1s0x3e5f696206f5b821:0xc9cdcbe0c00db2!8m2!3d25.2489912!4d55.3200949!16s%2Fg%2F11kyypxbmz?entry=ttu&g_ep=EgoyMDI1MDMxOS4yIKXMDSoASAFQAw%3D%3D"
                target="_black"
              >
                <div
                  className="text-base text-[#61B6F6]"
                  dangerouslySetInnerHTML={{
                    __html: contactUs?.address,
                  }}
                ></div>
              </a>
            </div>
          </div>
          {/*social icons */}
          <div className="flex gap-x-4 text-lg pt-10">
            {contactUs?.social_media?.map((media, index) => (
              <a key={index} href={media?.url} target="_blank">
                <ImageComponent
                  src={media?.image}
                  alt={media?.img_alt_text}
                  width={36}
                  height={36}
                />
              </a>
            ))}
          </div>
        </div>

        {/* Form Column */}
        <div>
          <QuotationRequestForm source={source} />
        </div>
      </div>
    </div>
  );
};

export default ContactUsPageFormCard;
