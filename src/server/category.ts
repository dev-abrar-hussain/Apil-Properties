import { Fetch } from "@/utils/fetch";

export interface ICategory {
  id: number;
  name: string;
  slug: string;
}
interface ICategoryResponse {
  data: ICategory[];
}

export const getCategories = async () => {
  const resCategories = await Fetch<ICategoryResponse>("categories");

  // Ensure response is valid
  if (!resCategories || !resCategories.data) {
    throw new Error("Failed to fetch bedroom data");
  }

  return resCategories.data;
};
