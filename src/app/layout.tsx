import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Pazebook — Search Facebook Page shops. Pay only when you receive it.",
  description:
    "Compare products sold by Facebook Pages by delivered price, quality and delivery performance. Check Page Trust Scores and pay through Protected Payment — the seller is paid only after you confirm delivery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
