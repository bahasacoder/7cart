import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import StickyMenu from "@/components/header/StickyMenu";
import { Suspense } from "react";
import FooterPanel from "@/components/footer/footer-panel";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "PasarBone.Com",
  description: "Situs UMKM Aslinya Bone",
};

export default function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
          <Suspense fallback={<div className="h-16 w-full" />}>
            <StickyMenu />
          </Suspense>
          {children}
          <FooterPanel />  
      </>    
  );
}
