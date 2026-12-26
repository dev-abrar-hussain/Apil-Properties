import { Fetch } from "@/utils/fetch";

export interface IPropertyTypes {
  id: number;
  name: string;
  slug: string;
}

export const getPropertyTypes = async () => {
  const resPropertyTypes = await Fetch<IPropertyTypes>("property-types");

  if (!resPropertyTypes || !Array.isArray(resPropertyTypes)) {
    throw new Error("Failed to fetch valid property types");
  }

  return resPropertyTypes; 
};

