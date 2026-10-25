import "./globals.css";
import { Poppins, Lora } from "next/font/google";
import LoginTracker from "@/components/LoginTracker";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

// Serif display face, matches the Homely marketing site (headings in Lora).
const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata = {
  title: "Your account · Homely",
  description:
    "Your Homely account, upload documents, track your journey to owning, and manage your homes.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E3826",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IE" className={`${poppins.variable} ${lora.variable}`}>
      <body>
        <LoginTracker />
        {children}
      </body>
    </html>
  );
}
