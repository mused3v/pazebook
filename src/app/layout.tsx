import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./fonts.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileNav from "@/components/MobileNav";
import HelpBubble from "@/components/HelpBubble";

export const metadata: Metadata = {
  title: "Pazebook — the AI Page Agent for Facebook Page owners",
  description:
    "One monitored AI assistant for your Facebook Page: it answers messages, takes orders, confirms COD, sends delivery updates, drafts posts and writes your daily report — while you watch, approve and pause anytime. Page Scanner, Protected Payment and product discovery are coming next.",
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
