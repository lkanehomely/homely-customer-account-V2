import "./globals.css";
import { Poppins, Fraunces } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

// Fraunces — editorial serif for display headings and big figures.
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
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
  themeColor: "#163A2B",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IE" className={`${poppins.variable} ${fraunces.variable}`}>
      <body>{children}</body>
    </html>
  );
}
