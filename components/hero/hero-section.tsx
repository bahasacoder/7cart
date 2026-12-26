'use client'
import Link from "next/link";
import { useEffect, useState, useRef, useCallback } from 'react'
import { ArrowRightIcon } from 'lucide-react'
import Autoplay from 'embla-carousel-autoplay'
import { Separator } from '@/components/ui/separator'
import { type CarouselApi, Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

export type MenuData = {
  id: number
  img: string
  imgAlt: string
  userAvatar: string
  userComment: string
}

const HeroSection = ({ menudata }: { menudata: MenuData[] }) => {
  const [mainApi, setMainApi] = useState<CarouselApi>()
  const [thumbApi, setThumbApi] = useState<CarouselApi>()
  const [commentsApi, setCommentsApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!mainApi) {
      return
    }

    setCurrent(mainApi.selectedScrollSnap())
    mainApi.on('select', () => {
      const selectedIndex = mainApi.selectedScrollSnap()

      setCurrent(selectedIndex)

      // Sync all carousels with main carousel
      thumbApi?.scrollTo(selectedIndex)
      commentsApi?.scrollTo(selectedIndex)
    })
  }, [mainApi, thumbApi, commentsApi])

  useEffect(() => {
    if (!thumbApi) {
      return
    }

    thumbApi.on('select', () => {
      const selectedIndex = thumbApi.selectedScrollSnap()

      setCurrent(selectedIndex)

      // Sync main and comments carousel with thumbnail carousel
      mainApi?.scrollTo(selectedIndex)
      commentsApi?.scrollTo(selectedIndex)
    })
  }, [thumbApi, mainApi, commentsApi])

  useEffect(() => {
    if (!commentsApi) {
      return
    }

    commentsApi.on('select', () => {
      const selectedIndex = commentsApi.selectedScrollSnap()

      setCurrent(selectedIndex)

      // Sync main and thumbnail carousel with comments carousel
      mainApi?.scrollTo(selectedIndex)
      thumbApi?.scrollTo(selectedIndex)
    })
  }, [commentsApi, mainApi, thumbApi])

  const handleThumbClick = useCallback(
    (index: number) => {
      mainApi?.scrollTo(index)
    },
    [mainApi]
  )

  const plugin = useRef(Autoplay({ delay: 3000, stopOnInteraction: false }))

  return (
    <section className='flex-1 overflow-x-hidden pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-24'>
      <div className='mx-auto flex h-full max-w-7xl flex-col gap-10 px-4 sm:gap-14 sm:px-6 lg:gap-16 lg:px-8'>
        {/* Hero Header */}
        <div className='grid grid-cols-1 items-center gap-8 md:gap-12 lg:grid-cols-5 lg:gap-8'>
          {/* Kolom Kiri: Teks & Tombol CTA */}
          <div className='flex w-full flex-col justify-center gap-4 sm:gap-5 max-lg:items-center lg:col-span-3'>
            <h1 className='text-2xl leading-tight font-bold tracking-tight text-balance max-lg:text-center sm:text-4xl md:text-5xl lg:leading-[1.2]'>
              Supplier Ayam Kampung Asli
            </h1>

            <p className='text-muted-foreground max-w-xl text-base leading-relaxed max-lg:text-center sm:text-lg lg:text-xl'>
              Menyediakan Produk Ayam Kampung Asli dengan kualitas terbaik, yang
              dikembangkan secara alami.
            </p>

            <div className="mt-2 flex w-full flex-col items-stretch justify-center gap-3 sm:w-fit sm:flex-row sm:items-center sm:gap-4">
              <Link
                href="/products"
                className="group relative inline-flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto sm:min-w-[165px] sm:text-base before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-[length:250%_250%,100%_100%] before:bg-[position:200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-[position:-100%_0,0_0] dark:before:bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.2)_50%,transparent_75%,transparent_100%)]"
              >
                <span>Order now</span>
                <ArrowRightIcon className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/how-to-order"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary/10 px-6 text-sm font-semibold text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto sm:min-w-[165px] sm:text-base"
              >
                Book table
              </Link>
            </div>
          </div>

          {/* Kolom Kanan: Carousel Gambar Utama */}
          <Carousel
            className="w-full lg:col-span-2"
            setApi={setMainApi}
            plugins={[plugin.current]}
            opts={{
              loop: true,
            }}
          >
            <CarouselContent>
              {menudata.map((item) => (
                <CarouselItem
                  key={item.id}
                  className="flex w-full items-center justify-center"
                >
                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl md:w-80 lg:w-full lg:max-w-[380px]">
                    <img
                      src={item.img}
                      alt={item.imgAlt}
                      className="size-full object-cover transition-transform duration-300 md:object-contain md:drop-shadow-md"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>

        {/* Bagian Bawah: Thumbnail Carousel & Ulasan Pelanggan */}
        <div className='grid grid-cols-1 items-center gap-8 md:gap-10 lg:grid-cols-5 lg:gap-12'>
          {/* Thumbnail Selector */}
          <Carousel
            className='relative w-full max-lg:order-2 lg:col-span-3'
            setApi={setThumbApi}
            opts={{
              loop: true,
              align: 'start',
            }}
          >
            <div className='from-background pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r to-transparent sm:w-14 lg:w-20' />
            <div className='from-background pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l to-transparent sm:w-14 lg:w-20' />

            <CarouselContent className='-ml-2 py-2 sm:-ml-4'>
              {menudata.map((item, index) => (
                <CarouselItem
                  key={item.id}
                  className='basis-1/2 cursor-pointer pl-2 sm:basis-1/3 sm:pl-4 md:basis-1/4 lg:basis-1/3 xl:basis-1/4'
                  onClick={() => handleThumbClick(index)}
                >
                  <div
                    className={cn(
                      'relative mx-auto flex h-28 w-full max-w-[160px] items-center justify-center transition-transform duration-200 sm:h-32',
                      current === index ? 'scale-105' : 'opacity-80 hover:opacity-100'
                    )}
                  >
                    <div
                      className={cn(
                        'absolute inset-x-0 bottom-0 -z-10 flex justify-center transition-colors',
                        current === index ? 'text-primary' : 'text-border'
                      )}
                    >
                      <svg
                        xmlns='http://www.w3.org/2000/svg'
                        viewBox='0 0 161 92'
                        fill='none'
                        className='h-auto w-full max-w-[155px]'
                      >
                        <path
                          d='M0.682517 80.6118L0.501193 39.6946C0.480127 34.9409 3.80852 30.8294 8.46241 29.8603L148.426 0.713985C154.636 -0.579105 160.465 4.16121 160.465 10.504V80.7397C160.465 86.2674 155.98 90.7465 150.453 90.7397L10.6701 90.5674C5.16936 90.5607 0.706893 86.1125 0.682517 80.6118Z'
                          stroke='currentColor'
                          strokeWidth='1.5'
                        />
                      </svg>
                    </div>
                    <img
                      src={item.img}
                      alt={item.imgAlt}
                      className='size-20 object-contain sm:size-24'
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {/* Carousel Ulasan Pelanggan */}
          <Carousel
            className='flex w-full items-center justify-center max-lg:order-1 lg:col-span-2'
            setApi={setCommentsApi}
            opts={{
              loop: true,
            }}
          >
            <CarouselContent>
              {menudata.map((item) => (
                <CarouselItem
                  key={item.id}
                  className='flex h-full min-h-14 w-full flex-col items-center justify-center gap-3 px-4 text-center sm:flex-row sm:gap-4 sm:px-6 sm:text-left'
                >
                  <img
                    src={item.userAvatar}
                    alt={item.imgAlt}
                    className='border-background size-10 shrink-0 rounded-full border-2 object-cover shadow-md sm:size-11 sm:border-4'
                  />
                  <Separator
                    orientation='vertical'
                    className='bg-primary hidden !h-6 !w-0.5 shrink-0 !rounded-full sm:block'
                  />
                  <p className='text-card-foreground text-sm leading-snug sm:text-base'>
                    {item.userComment}
                  </p>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </div>
    </section>

  )
}

export default HeroSection
