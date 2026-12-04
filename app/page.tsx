import Image from "next/image"; 
import { Suspense } from 'react'

export default function Home() {
  //      <DialogBoxHome />

  return (
    <>
     <div className="flex flex-col items-center justify-center min-h-screen py-2">
      <h1 className="text-3xl font-bold">Welcome to My App</h1>
      <p className="text-lg text-muted-foreground">
        This is a simple home page built with Next.js and Tailwind CSS.
      </p>
     </div>
    </>
  );
}

// export const instant = false

