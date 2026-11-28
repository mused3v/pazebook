import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileNav from "@/components/MobileNav";
import HelpBubble from "@/components/HelpBubble";

export const metadata: Metadata = {
  title: "Pazebook — Search Facebook Page shops. Pay only when you receive it.",
  description:
    "Compare products sold by Facebook Pages by delivered price, quality and delivery performance. Check Page Trust Scores and pay through Protected Payment — the seller is paid only after you confirm delivery.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <MobileNav />
        <HelpBubble />
      </body>
    </html>
  );
}
