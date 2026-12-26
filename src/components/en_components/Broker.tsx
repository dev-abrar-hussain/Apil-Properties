// import Image from "next/image";
// import Button from "@/components/button";
// import LeadForm from "./inquiry/LeadForm";
import ButtonCta from "@/en_components/inquiry/popups/ButtonCta";
import ImageComponent from "@/en_components/ui/ImageComponent";


export default function Broker() {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center bg-cover bg-center h-auto md:h-24 bg-[url('/assets/images/brockerbg.webp')] py-6 px-8 mb-20 rounded-lg">
      <div className="flex flex-col md:flex-row items-center mb-6 md:mb-0">
        <ImageComponent
          src={"asset/image/brokersimgs_1764928280.webp"}
          alt="Apil Brokers"
          width={170}
          height={50}
          className="pr-4 pb-3 sm:pb-0"
        />
        <p className="text-sm text-white text-center md:text-left">
          <strong className="text-[18px] leading-[20px]">Find a Broker</strong>
          <br />
          Find trusted agents awarded for their excellent performance
        </p>
      </div>
      <div className="w-full md:w-auto text-center md:text-left">
        {/* <Button text="Find Best Agents" link="/contact" /> */}
        {/* <LeadForm btn_text="Find Best Agents" btn_class="" /> */}
        <ButtonCta btn_text="Find Best Agents" 
        form_title={`Get expert investment advice for free`} 
        source={"Brokers"} />
      </div>
    </div>
  );
}
