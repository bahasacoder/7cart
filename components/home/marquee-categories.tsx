'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay } from 'swiper/modules'

import 'swiper/css'
import categoriesData from '@/data/categories.json'
const CATEGORIES = categoriesData.categories


export default function MarqueeCategries() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <section className='border-border/60 bg-background relative w-full overflow-hidden border-y py-8 sm:py-10 lg:py-12'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header Bagian Kategori */}
        <div className='mb-6 flex flex-col items-center justify-between gap-2 text-center sm:mb-8 sm:flex-row sm:text-left'>
          <div>
            <p className='text-muted-foreground text-xs font-semibold tracking-widest uppercase'>
              Jelajahi Pilihan
            </p>
            <h2 className='text-foreground mt-1 text-xl font-bold tracking-tight sm:text-2xl'>
              Kategori Produk PasarBone
            </h2>
          </div>
          <Link
            href='/produk'
            className='text-foreground hover:text-muted-foreground text-xs font-semibold underline underline-offset-4 transition-colors sm:text-sm'
          >
            Lihat Semua Kategori →
          </Link>
        </div>
      </div>

      {/* Wrapper Marquee dengan Edge Fade Gradient */}
      <div className='relative mx-auto max-w-[1440px]'>
        <div className='from-background pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r to-transparent sm:w-20 lg:w-28' />
        <div className='from-background pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l to-transparent sm:w-20 lg:w-28' />

        {!mounted ? (
          /* Tampilan statis saat prerender agar bebas error new Date() dari Swiper */
          <div className='flex gap-4 overflow-hidden px-4 py-1 sm:gap-6 lg:gap-8'>
            {CATEGORIES.slice(0, 6).map((category) => (
              <Link
                key={category.id}
                href={category.href}
                className='border-border/80 relative flex h-24 w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-white p-3 shadow-2xs sm:h-28 sm:w-52 sm:p-4 lg:h-32 lg:w-60'
              >
                <div className='relative size-full'>
                  <Image
                    src={category.img}
                    alt={category.name}
                    fill
                    sizes='(max-width: 640px) 176px, (max-width: 1024px) 208px, 240px'
                    className='object-contain'
                  />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <Swiper
            slidesPerView='auto'
            spaceBetween={16}
            breakpoints={{
              640: { spaceBetween: 24 },
              1024: { spaceBetween: 32 },
            }}
            loop={true}
            speed={6000}
            allowTouchMove={true}
            autoplay={{
              delay: 0,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            modules={[Autoplay]}
            className='[&_.swiper-wrapper]:!ease-linear'
          >
            {CATEGORIES.map((category) => (
              <SwiperSlide key={category.id} className='!w-auto py-1'>
                <Link
                  href={category.href}
                  className='group border-border/80 hover:border-foreground/40 relative flex h-24 w-44 items-center justify-center overflow-hidden rounded-2xl border bg-white p-3 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:h-28 sm:w-52 sm:p-4 lg:h-32 lg:w-60'
                >
                  <div className='relative size-full'>
                    <Image
                      src={category.img}
                      alt={category.name}
                      fill
                      sizes='(max-width: 640px) 176px, (max-width: 1024px) 208px, 240px'
                      className='object-contain transition-transform duration-300 group-hover:scale-105'
                    />
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  )
}
