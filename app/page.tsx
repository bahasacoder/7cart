import Image from "next/image"; 
import { Suspense } from 'react'
import HeroPage from "@/components/hero/hero-page";
import MarqueeCategories from "@/components/home/marquee-categories";
import HotTwoProducts from "@/components/home/hot-two";
import ProductHome from "@/components/home/product-home";
import DialogBoxHome from "@/components/home/dialog-box-home";

export default function Home() {  
    //  <Suspense fallback={<div className="h-16 w-full" />}>
    //     <DialogBoxHome />
    //   </Suspense>

  return (
    <>
      <HeroPage />
      <MarqueeCategories />
      <HotTwoProducts />
      <ProductHome />
      
    </>
  );
}

//export const instant = false

