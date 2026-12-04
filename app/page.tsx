import Image from "next/image"; 
import { Suspense } from 'react'
import HeroPage from "@/components/hero/hero-page";
import MarqueeCategories from "@/components/home/marquee-categories";
import HotTwoProducts from "@/components/home/hot-two";

export default function Home() {
  //      <DialogBoxHome />

  return (
    <>
      <HeroPage />
      <MarqueeCategories />
      <HotTwoProducts />
    </>
  );
}

//export const instant = false

