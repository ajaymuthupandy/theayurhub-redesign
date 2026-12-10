import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const logo = Montserrat({ variable: "--font-logo", subsets: ["latin"], weight: ["300", "400", "500"] });

export const metadata: Metadata = {
  title: "The Ayur Hub | Relax Release Reload",
  description: "Ayurvedic treatments, Balinese purification, massage, yoga, rituals and online classes in Bali.",
  icons: { icon: "/img/logo.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={logo.variable}>
      <body>{children}</body>
    </html>
  );
}
