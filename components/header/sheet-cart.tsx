'use client'

import Link from 'next/link'
import {
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  Trash2Icon,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'

import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  decreaseQuantity,
  increaseQuantity,
  removeItemFromCart,
} from '@/lib/features/cart/cartSlice'
import { formatIDR } from '@/actions/generalFunctions'
import { cn } from '@/lib/utils'

interface CartItem {
  id: string
  idList?: string
  productName: string
  quantity: number
  hargaItem?: number
}

export default function ViewCartSheet() {
  const dispatch = useDispatch()
  const cartItems = useSelector(
    (state: { cart: { items: CartItem[] } }) => state.cart.items ?? []
  )

  const displayCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )
  const totalItemsCount = displayCount
  const subtotal = cartItems.reduce(
    (total, item) => total + (item.hargaItem ?? 0) * item.quantity,
    0
  )

  return (
    <Sheet>
      <Tooltip>
        <TooltipTrigger
          render={
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: 'outline', size: 'icon' }),
                'border-border/70 bg-background/80 hover:bg-accent relative size-9 rounded-full shadow-2xs backdrop-blur-xs transition-all sm:size-10'
              )}
            />
          }
        >
          <ShoppingCartIcon className='size-4' />
          <span className='sr-only'>Keranjang Belanja</span>

          {displayCount > 0 && (
            <span className='bg-primary text-primary-foreground ring-background absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full text-[10px] font-bold ring-2'>
              {displayCount > 99 ? '99+' : displayCount}
            </span>
          )}
        </TooltipTrigger>
        <TooltipContent>Keranjang ({displayCount})</TooltipContent>
      </Tooltip>

      <SheetContent className='flex w-full flex-col p-0 sm:max-w-md'>
        <SheetHeader className='border-border/60 border-b px-6 py-5 text-left'>
          <SheetTitle className='flex items-center gap-2.5 text-lg'>
            <div className='bg-primary/10 text-primary flex size-8 items-center justify-center rounded-full'>
              <ShoppingBagIcon className='size-4' />
            </div>
            <span>Keranjang Belanja</span>
            <span className='bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-xs font-semibold'>
              {totalItemsCount}
            </span>
          </SheetTitle>
          <SheetDescription className='text-xs'>
            Periksa kembali item pilihan Anda sebelum melanjutkan ke pembayaran.
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-y-auto py-4'>
          {cartItems.length === 0 ? (
            <div className='text-muted-foreground flex h-full flex-col items-center justify-center gap-2 text-center'>
              <ShoppingCartIcon className='size-10 opacity-40' />
              <p className='text-sm font-medium'>
                Keranjang belanja masih kosong
              </p>
            </div>
          ) : (
            <ul className='divide-y'>
              {cartItems.map((item) => (
                <li
                  key={item.id}
                  className='flex items-center justify-between gap-4 py-3'
                >
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-medium'>
                      {item.productName}{' '}
                      <span className='text-muted-foreground text-xs'>
                        ({item.idList})
                      </span>
                    </p>
                    <p className='text-muted-foreground text-xs'>
                      {formatIDR(item.hargaItem ?? 0)}
                    </p>
                  </div>

                  <div className='flex items-center gap-1.5'>
                    <Button
                      variant='outline'
                      size='icon'
                      className='size-7 rounded-full'
                      onClick={() => {
                        if (item.idList) dispatch(decreaseQuantity(item.idList))
                      }}
                    >
                      <MinusIcon className='size-3' />
                      <span className='sr-only'>Kurangi jumlah</span>
                    </Button>

                    <span className='w-6 text-center text-xs font-medium'>
                      {item.quantity}
                    </span>

                    <Button
                      variant='outline'
                      size='icon'
                      className='size-7 rounded-full'
                      onClick={() => {
                        if (item.idList) dispatch(increaseQuantity(item.idList))
                      }}
                    >
                      <PlusIcon className='size-3' />
                      <span className='sr-only'>Tambah jumlah</span>
                    </Button>

                    <Button
                      variant='ghost'
                      size='icon'
                      className='text-destructive hover:text-destructive size-7 rounded-full'
                      onClick={() => {
                        if (item.idList) dispatch(removeItemFromCart(item.idList))
                      }}
                    >
                      <Trash2Icon className='size-3.5' />
                      <span className='sr-only'>Hapus item</span>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cartItems.length > 0 && (
          <SheetFooter className='flex-col gap-3 border-t pt-4 sm:flex-col'>
            <div className='flex items-center justify-between text-sm font-semibold'>
              <span>Subtotal</span>
              <span>{formatIDR(subtotal)}</span>
            </div>
            <SheetClose
              render={
                <Link
                  href='/checkout'
                  className='bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-10 w-full items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors'
                />
              }
            >
              Lanjut ke Checkout
            </SheetClose>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

