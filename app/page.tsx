import Image from "next/image"; 
import { Suspense } from 'react'
import StickyMenu from "@/components/header/StickyMenu";
import HeroPage from "@/components/hero/hero-page";
import MarqueeCategories from "@/components/home/marquee-categories";
import HotTwoProducts from "@/components/home/hot-two";
import ProductHome from "@/components/home/product-home";
import DialogBoxHome from "@/components/home/dialog-box-home";
import FooterPanel from "@/components/footer/footer-panel";

export default function Home() {  
    //  <Suspense fallback={<div className="h-16 w-full" />}>
    //     <DialogBoxHome />
    //   </Suspense>

  return (
    <>
       <Suspense fallback={<div className="h-16 w-full" />}>
            <StickyMenu />
          </Suspense>
      <HeroPage />
      <MarqueeCategories />
      <HotTwoProducts />
      <ProductHome />
      <FooterPanel />  
      
    </>
  );
}

//export const instant = false

