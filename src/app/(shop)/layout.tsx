import { Unbounded } from "next/font/google";
import AnnouncementBar from "@/components/shop/AnnouncementBar";
import Navbar from "@/components/shop/Navbar";
import Footer from "@/components/shop/Footer";
import FloatingContact from "@/components/shop/FloatingContact";
import ChristmasDecor from "@/components/shop/ChristmasDecor";
import TabReminder from "@/components/shop/TabReminder";

// Tipografía ancha para títulos y logo (el texto común sigue en Geist)
const display = Unbounded({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={display.variable}>
      <ChristmasDecor />
      <TabReminder />
      <AnnouncementBar />
      <Navbar />
      <main className="mx-auto max-w-7xl px-4">{children}</main>
      <Footer />
      <FloatingContact />
    </div>
  );
}
