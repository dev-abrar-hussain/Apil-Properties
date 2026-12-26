"use client";

import { usePathname } from "next/navigation";
import type { IContactUs } from "@/types/contactUs";
import type {
  NavigationMarketLink,
  NavigationMenuMap,
} from "@/utils/navigationMenuFetch";
import Topbar from "./topbar";
import Navigationbar from "./navigationbar";

export default function EnglishHeader({
  contactUs,
  navigationMarkets,
  navigationMenus,
  uaeVideosHubAvailable,
  uaeQuestionsHubAvailable,
}: {
  contactUs: IContactUs;
  navigationMarkets: NavigationMarketLink[];
  navigationMenus: NavigationMenuMap;
  uaeVideosHubAvailable: boolean;
  uaeQuestionsHubAvailable: boolean;
}) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return (
    <>
      {!isHomePage && <Topbar contactUs={contactUs} />}
      <Navigationbar
        variant={isHomePage ? "home" : "default"}
        navigationMarkets={navigationMarkets}
        navigationMenus={navigationMenus}
        uaeVideosHubAvailable={uaeVideosHubAvailable}
        uaeQuestionsHubAvailable={uaeQuestionsHubAvailable}
      />
    </>
  );
}
