'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon, SparklesIcon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export default function DialogBoxHome() {
  const [open, setOpen] = useState(false)

  // Membuka dialog hanya setelah komponen dimuat di browser (mencegah hydration mismatch)
  useEffect(() => {
    const timer = setTimeout(() => {
      setOpen(true)
    }, 600)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className='border-border/80 bg-background w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl p-0 shadow-2xl sm:max-w-lg'>
        {/* Bagian Gambar Banner Atas */}
        <div className='bg-muted/40 border-border/60 relative aspect-[16/10] w-full overflow-hidden border-b'>
          <Image
            src='/images/boxdialog906.jpg'
            alt='Layanan Pembuatan Website UMKM PasarBone'
            fill
            sizes='(max-width: 640px) 90vw, 512px'
            className='object-cover transition-transform duration-500 hover:scale-105'
            priority
          />
          <div className='bg-primary text-primary-foreground absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide shadow-sm'>
            <SparklesIcon className='size-3' />
            <span>Promo UMKM Bone</span>
          </div>
        </div>

        {/* Bagian Konten Teks & CTA */}
        <div className='flex flex-col items-center space-y-4 p-5 text-center sm:p-7'>
          <DialogHeader className='space-y-2 text-center sm:text-center'>
            <DialogTitle className='text-foreground text-xl leading-snug font-bold tracking-tight sm:text-2xl'>
              Bangun Website Anda, Bersama Kami!
            </DialogTitle>
            <DialogDescription className='text-muted-foreground text-xs leading-relaxed sm:text-sm'>
              Tingkatkan jangkauan bisnis lokal Anda secara digital dengan
              tampilan profesional dan mudah dikelola.
            </DialogDescription>
          </DialogHeader>

          {/* Highlight Harga */}
          <div className='bg-secondary/70 border-border/80 w-full rounded-xl border px-4 py-3'>
            <p className='text-foreground text-sm font-semibold sm:text-base'>
              Layanan Pembuatan Website UMKM
            </p>
            <p className='text-primary mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl'>
              Mulai Rp 0!
            </p>
          </div>

          {/* Tombol Aksi Responsif */}
          <div className='flex w-full flex-col gap-2.5 pt-1 sm:flex-row'>
            <Button
              render={<Link href='/kontak' onClick={() => setOpen(false)} />}
              nativeButton={false}
              size='lg'
              className='w-full flex-1 rounded-full text-sm font-semibold'
            >
              Konsultasi Gratis
              <ArrowRightIcon className='ml-2 size-4' />
            </Button>

            <Button
              type='button'
              variant='outline'
              size='lg'
              onClick={() => setOpen(false)}
              className='w-full rounded-full text-sm font-medium sm:w-auto sm:px-6'
            >
              Nanti Saja
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
