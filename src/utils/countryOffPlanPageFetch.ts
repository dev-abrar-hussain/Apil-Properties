import type { CountryPageData } from "@/data/countries";
import {
  applyCommonListingContent,
  fetchCommonListingContent,
  OFFPLAN_STATUS_ID,
} from "@/utils/commonListingContent";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import type { ApiLocale } from "@/utils/fetch";

export type ApiBackedOffPlanCountryPageData = CountryPageData;

export async function fetchCountryOffPlanApiPage(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const country = await resolveCountryPage(countrySlug, locale);

  if (!country) return null;

  const content = await fetchCommonListingContent({
    countrySlug: country.slug,
    transactionType: "offplan",
    statusId: OFFPLAN_STATUS_ID,
    locale,
  });

  const appliedOffPlan = applyCommonListingContent(country.offPlan, content);

  return {
    ...country,
    offPlan: appliedOffPlan,
    recommended_searches: appliedOffPlan.recommended_searches,
  };
}

export { OFFPLAN_STATUS_ID };
