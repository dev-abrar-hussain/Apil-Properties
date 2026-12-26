import Image from "next/image";
// import Button from "@/components/button";
// import LeadForm from "./inquiry/LeadForm";
import ButtonCta from "@/ar_components/inquiry/popups/ButtonCta";


export default function Broker() {
  return (
   <div className="flex flex-col md:flex-row justify-between items-center bg-cover bg-center h-auto md:h-24 bg-[url('/assets/images/brockerbg.webp')] py-6 px-8 mb-20 rounded-lg">
  <div className="flex flex-col md:flex-row items-center mb-6 md:mb-0">
    <Image
      src={"/assets/images/brokersimgs.webp"}
      alt="وسطاء أبيل"
      width={170}
      height={50}
      className="pl-4 pb-3 sm:pb-0"
    />
    <p className="text-sm text-white text-center md:text-right">
      <strong className="text-[18px] leading-[20px]">ابحث عن وسيط</strong>
      <br />
      ابحث عن الوكلاء الموثوقين الذين تم منحهم جوائز لأدائهم الممتاز
    </p>
  </div>
  <div className="w-full md:w-auto text-center md:text-left">
    {/* <Button text="ابحث عن أفضل الوكلاء" link="/contact" /> */}
    {/* <LeadForm btn_text="ابحث عن أفضل الوكلاء" btn_class="" /> */}
    <ButtonCta btn_text="ابحث عن أفضل الوكلاء" 
    form_title="احصل على الأسعار الحالية والتوافر الآن" 
    source={"broker"} />

  </div>
</div>

  );
}
