import translations from "../../public/transalate.json";

// Define the type for the translations object
type Translations = { [key: string]: string | Translations };

export default function t(key: string): string {
  // key: "contact.contact_us_title"
  const keys = key.split(".");
  let result: string | Translations = translations;  // Adjusted the type here

  for (const k of keys) {
    if (typeof result === "object" && result !== null) {
      result = result[k];
    } else {
      return key; // fallback if not found
    }
  }

  return typeof result === "string" ? result : key;
}
