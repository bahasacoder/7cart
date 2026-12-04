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

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpen(true)
    }, 600)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className='border-border/80 bg-background w-[calc(100%-2.5rem)] max-w-[330px] overflow-hidden rounded-2xl p-0 shadow-xl sm:max-w-[370px]'>
        {/* Bagian Gambar Banner Lebih Ramping */}
        <div className='bg-muted/40 border-border/60 relative aspect-[16/9] w-full overflow-hidden border-b'>
          <Image
            src='/images/boxdialog906.jpg'
            alt='Layanan Pembuatan Website UMKM PasarBone'
            fill
            sizes='(max-width: 640px) 330px, 370px'
            className='object-cover transition-transform duration-500 hover:scale-105'
            priority
          />
          <div className='bg-primary text-primary-foreground absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide shadow-sm'>
            <SparklesIcon className='size-2.5' />
            <span>Promo UMKM Bone</span>
          </div>
        </div>

        {/* Bagian Konten Teks & CTA Compact */}
        <div className='flex flex-col items-center space-y-3 p-4 text-center sm:p-5'>
          <DialogHeader className='space-y-1 text-center sm:text-center'>
            <DialogTitle className='text-foreground text-base leading-snug font-bold tracking-tight sm:text-lg'>
              Bangun Website Anda, Bersama Kami!
            </DialogTitle>
            <DialogDescription className='text-muted-foreground text-xs leading-relaxed'>
              Tingkatkan jangkauan bisnis lokal Anda dengan tampilan profesional.
            </DialogDescription>
          </DialogHeader>

          {/* Highlight Harga Compact */}
          <div className='bg-secondary/70 border-border/80 w-full rounded-xl border px-3 py-2'>
            <p className='text-foreground text-xs font-medium'>
              Pembuatan Website UMKM
            </p>
            <p className='text-primary text-lg font-extrabold tracking-tight sm:text-xl'>
              Mulai Rp 0!
            </p>
          </div>

          {/* Tombol Aksi */}
          <div className='flex w-full items-center gap-2 pt-0.5'>
            <Button
              render={<Link href='/kontak' onClick={() => setOpen(false)} />}
              nativeButton={false}
              size='sm'
              className='h-9 flex-1 rounded-full text-xs font-semibold'
            >
              Konsultasi Gratis
              <ArrowRightIcon className='ml-1.5 size-3.5' />
            </Button>

            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => setOpen(false)}
              className='h-9 rounded-full px-3.5 text-xs font-medium'
            >
              Tutup
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
