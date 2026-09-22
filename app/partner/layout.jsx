import PartnerShell from "@/components/partner/PartnerShell";

export const metadata = { title: "Homely Partner Portal" };

export default function PartnerLayout({ children }) {
  return <PartnerShell>{children}</PartnerShell>;
}
