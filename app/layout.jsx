import "./globals.css";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  title: "Your account · Homely",
  description:
    "Your Homely account — upload documents, track your journey to owning, and manage your homes.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#176B43",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IE" className={poppins.variable}>
      <body>{children}</body>
    </html>
  );
}
