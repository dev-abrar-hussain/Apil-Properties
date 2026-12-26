import { Fetch } from "@/utils/fetch";

export interface ICountryCode {
  id: number;
  name: string;
  iso: string;
  phone_code: string;
  flag: string;
  status: boolean;
}
interface ICountryCodeResponse {
  data: ICountryCode[];
}

export const getCountryCodes = async () => {
  const resCountryCodes = await Fetch<ICountryCodeResponse>("country-code");

  // Ensure response is valid
  if (!resCountryCodes || !resCountryCodes.data) {
    throw new Error("Failed to fetch country code data");
  }

  return resCountryCodes.data;
};
