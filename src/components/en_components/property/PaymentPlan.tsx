"use client";

import Image from "next/image";
// import LeadForm from "../inquiry/LeadForm";
import ButtonCta from "@/en_components/inquiry/popups/ButtonCta";


// Define the type for the payment plan
interface PaymentPlanType {
  percentage: number;
  heading: string;
  sub_heading: string;
}

interface PaymentPlanProps {
  paymentPlans: PaymentPlanType[];
  title: string;

}

export default function PaymentPlan({ paymentPlans,title }: PaymentPlanProps) {
  // Static arrays for icons and images
  const topIcons = [
    "/assets/icons/Downpayment.svg",
    "/assets/icons/Construction.svg",
    "/assets/icons/Handover.svg",
  ];

  const bottomImages = [
    "/assets/images/plan1.png",
    "/assets/images/Construction2.png",
    "/assets/images/H-over.png",
  ];

  if (!paymentPlans || paymentPlans.length === 0) {
    return <p>Payment plans are not available.</p>;
  }

  return (
    <div className="border-t pt-10 pb-5 md:pb-20">
      <div className="flex justify-between items-center flex-wrap">
        <h2 className="text-[22px] leading-[28px] font-black text-black pb-3">
          Payment Plan of {title}
        </h2>

        {/* <LeadForm
          btn_text="Download Plan"
          btn_class="flex justify-center gap-2 items-center shadow-md text-base bg-primary text-white backdrop-blur-md isolation-auto before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary hover:text-gray-50 before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-4 py-[6px] overflow-hidden rounded-lg group"
        /> */}
        <ButtonCta btn_text="Download Plan" 
        form_title={`Download Payment plan for free`} 
        source={"Floor plan"} />
      </div>
      <div className="flex flex-wrap gap-6 pt-5">
        {paymentPlans.map((plan, index) => (
          <div
            key={index}
            className="isolate bg-white shadow-md border border-gray-200 rounded-[20px] p-[26px] relative w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.33%-16px)] overflow-hidden"
          >
            {/* Top Static Icon */}
            <Image
              src={topIcons[index % topIcons.length]} // Static array used here
              alt={`Top icon for ${plan.heading}`}
              width={50}
              height={50}
            />
            <h3 className="text-[50px] leading-7 text-[#E7632B] font-bold pt-[20px] pb-[10px]">
              {plan.percentage}
              <span className="text-[32px] leading-7 text-secondary font-normal">
                %
              </span>
            </h3>
            <h4 className="relative z-10 text-[18px] leading-[22px] font-bold text-black [text-shadow:0_1px_3px_rgba(255,255,255,1)]">
              {plan.heading}
            </h4>
            <p className="relative z-10 text-[15px] leading-[22px] font-normal text-black [text-shadow:0_1px_3px_rgba(255,255,255,1)]">
              {plan.sub_heading}
            </p>
            {/* Bottom Static Image */}
            <Image
              src={bottomImages[index % bottomImages.length]} // Static array used here
              alt={`Bottom image for ${plan.heading}`}
              width={100}
              height={100}
              className="pointer-events-none absolute bottom-0 right-[-10px] z-0"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
