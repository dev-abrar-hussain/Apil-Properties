import { permanentRedirect } from "next/navigation";

export default function PropertyDetailRedirectPage() {
  permanentRedirect("/properties");
}
