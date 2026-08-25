import { redirect } from "next/navigation";

// The account app entry. The account area gates on auth (client-side in this
// prototype) and bounces to /login when signed out.
export default function Page() {
  redirect("/account");
}
