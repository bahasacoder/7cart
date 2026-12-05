'use client'
import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  CreditCardIcon,
  LogInIcon,
  MenuIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  Trash2Icon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import MenuDropdown from './menu-dropdown'
import DesktopNavigation from './desktop-navigation'
import MobileNavigation, {
  type NavigationSection,
} from './mobile-navigation'
import { cn } from '@/lib/utils'
import PbcLogo from '@/public/pbc-logo.svg'
import { formatIDR } from '@/actions/generalFunctions';
import { removeItemFromCart, onUpdateQuantity, increaseQuantity, decreaseQuantity, clearCart } from '@/lib/features/cart/cartSlice';
import { useAppSelector, useAppDispatch } from "@/lib/hooks";


type SheetContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
}

const SheetContext = createContext<SheetContextValue | null>(null)

const useSheet = () => {
  const context = useContext(SheetContext)
  if (!context) throw new Error('Sheet components must be used within Sheet')
  return context
}

const Sheet = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false)
  return (
    <SheetContext.Provider value={{ open, setOpen }}>
      {children}
    </SheetContext.Provider>
  )
}

type SheetControlProps = {
  asChild?: boolean
  className?: string
  children?: ReactNode
  render?: ReactElement
}

const SheetTrigger = ({ asChild, className, children, render }: SheetControlProps) => {
  const { open, setOpen } = useSheet()
  const target = render ?? children
  if ((render || asChild) && isValidElement(target)) {
    const child = target as ReactElement<{
      onClick?: (event: any) => void
      children?: ReactNode
      className?: string
    }>
    return cloneElement(child, {
      className: cn(child.props.className, className),
      children: render ? children : child.props.children,
      onClick: (event) => {
        child.props.onClick?.(event)
        setOpen(!open)
      },
    })
  }
  return <button className={className} onClick={() => setOpen(!open)}>{children}</button>
}

const SheetClose = ({ asChild, children }: SheetControlProps) => {
  const { setOpen } = useSheet()
  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ onClick?: (event: any) => void }>
    return cloneElement(child, {
      onClick: (event) => {
        child.props.onClick?.(event)
        setOpen(false)
      },
    })
  }
  return <button onClick={() => setOpen(false)}>{children}</button>
}

const SheetContent = ({
  children,
  className,
  side = 'right',
}: {
  children: ReactNode
  className?: string
  side?: 'left' | 'right'
}) => {
  const { open, setOpen } = useSheet()
  if (!open) return null
  return (
    <div
      className='fixed inset-0 z-50 bg-black/50'
      role='presentation'
      onClick={() => setOpen(false)}
    >
      <section
        role='dialog'
        aria-modal='true'
        className={`bg-background fixed inset-y-0 ${side === 'left' ? 'left-0' : 'right-0'} ${className ?? ''}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type='button'
          aria-label='Close cart'
          className='absolute right-4 top-4'
          onClick={() => setOpen(false)}
        >
          ×
        </button>
        {children}
      </section>
    </div>
  )
}

const SheetHeader = ({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) => (
  <div className={cn('flex flex-col gap-1.5 p-4', className)}>{children}</div>
)
const SheetTitle = ({ children, className }: { children: ReactNode; className?: string }) => (
  <h2 className={className}>{children}</h2>
)
const SheetDescription = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn('text-muted-foreground text-sm', className)}>{children}</p>
)
const SheetFooter = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={className}>{children}</div>
)

type HeaderProps = {
  navigationData: NavigationSection[]
  className?: string
}

const HeaderMenu = ({ navigationData, className }: HeaderProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items) ?? [];
  const totalItemsCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );
  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.hargaItem) || 0) * item.quantity,
    0
  )

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0)
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // 1. Tambahkan state ini di bagian atas komponen StickyMenu / Header Anda:
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const displayCount = isMounted ? totalItemsCount : 0;

  function buttonVariants({ variant, size }: { variant: string; size: string }): string {
    const variants: Record<string, string> = {
      default: 'bg-primary text-primary-foreground hover:bg-primary/90',
      destructive: 'bg-destructive text-white hover:bg-destructive/90',
      outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
      ghost: 'hover:bg-accent hover:text-accent-foreground',
      link: 'text-primary underline-offset-4 hover:underline',
    }
    const sizes: Record<string, string> = {
      default: 'h-9 px-4 py-2',
      sm: 'h-8 rounded-md px-3 text-xs',
      lg: 'h-10 rounded-md px-6',
      icon: 'size-9',
    }

    return `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 ${variants[variant] ?? variants.default} ${sizes[size] ?? sizes.default}`
  }

  return (
    <header
      className={cn(
      'fixed top-0 z-50 w-full transition-all duration-300',
      isScrolled
        ? 'bg-background/85 supports-[backdrop-filter]:bg-background/70 h-16 border-b border-border/60 shadow-sm backdrop-blur-xl'
        : 'bg-background/40 lg:bg-transparent h-16 border-b border-transparent backdrop-blur-md lg:h-20 lg:backdrop-blur-none',
      className
    )}
    >
      <div className='mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8'>
         
        {/* Mobile Navigation Drawer */}
        <div className='hidden invisible pointer-events-none flex items-center gap-2 lg:hidden'  aria-hidden="true">
          <MobileNavigation navigationData={navigationData} />
        </div>
        {/* Logo */}
      <Link
        href='/'
        className='group flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-90'
      >
        <div className='relative flex size-9 items-center justify-center overflow-hidden rounded-xl transition-transform duration-300 group-hover:scale-105 sm:size-10'>
          <Image
            src={PbcLogo}
            alt='PasarBone Logo'
            width={40}
            height={40}
            className='size-full object-contain'
          />
        </div>
        <span className='text-primary text-lg font-bold tracking-tight sm:text-xl'>
          PasarBone
        </span>
      </Link>

    {/* Tengah: Desktop Navigation Pill */}
    <div className='hidden lg:flex lg:items-center'>
      <DesktopNavigation
        navigationData={navigationData}
        className={cn(
          'rounded-full px-2 py-1 transition-all duration-300',
          !isScrolled &&
            'bg-background/60 border-border/40 border shadow-xs backdrop-blur-md'
        )}
      />
    </div>


    {/* Kanan: Action Controls */}
    <div className='flex shrink-0 items-center gap-1.5 sm:gap-2.5'>
          <TooltipProvider>
            {/* Slide-Over Cart Drawer (Sheet) */}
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
                <SheetHeader className='border-b border-border/60 px-6 py-5 text-left'>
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
                    Periksa kembali item pilihan Anda sebelum melanjutkan ke
                    pembayaran.
                  </SheetDescription>
                </SheetHeader>

                {/* Cart Items List */}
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
                              {item.productName} <span className='text-muted-foreground text-xs'>({item.idList})</span>
                            </p>
                            <p className='text-muted-foreground text-xs'>
                            </p>
                            <p className='text-muted-foreground text-xs'>
                              {formatIDR(item.hargaItem ?? 0)}
                            </p>
                          </div>

                          {/* Quantity Controls */}
                          <div className='flex items-center gap-1.5'>
                            <Button
                              variant='outline'
                              size='icon'
                              className='size-7 rounded-full'
                              onClick={() => {
                                if (item.idList) dispatch(decreaseQuantity(item.idList));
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
                                if (item.idList) dispatch(increaseQuantity(item.idList));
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
                                if (item.idList) dispatch(removeItemFromCart(item.idList));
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

                {/* Drawer Footer */}
                {cartItems.length > 0 && (
                  <SheetFooter className='flex-col gap-3 border-t pt-4 sm:flex-col'>
                    <div className='flex items-center justify-between text-sm font-semibold'>
                      <span>Subtotal</span>
                      <span>{formatIDR(subtotal)}</span>
                    </div>
                    <SheetClose asChild>
                      <Link
                        href='/checkout'
                        className='bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-10 w-full items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors'
                      >
                        Lanjut ke Checkout
                      </Link>
                    </SheetClose>
                  </SheetFooter>
                )}
              </SheetContent>
            </Sheet>

            {/* Checkout Button (Icon Only) */}
            <Tooltip>
              <TooltipTrigger>
                <Link
                  href='/checkout'
                  className='border-input bg-background hover:bg-accent hover:text-accent-foreground inline-flex size-9 items-center justify-center rounded-full border shadow-xs transition-colors'
                >
                  <CreditCardIcon className='size-4' />
                  <span className='sr-only'>Checkout</span>
                </Link>
              </TooltipTrigger>
              <TooltipContent>Checkout</TooltipContent>
            </Tooltip>

            {/* Mobile Login Button (Icon Only) */}
            <Tooltip>
              <TooltipTrigger>
                <Link
                  href='/login'
                  className='bg-primary text-primary-foreground hover:bg-primary/90 inline-flex size-9 items-center justify-center rounded-full transition-colors sm:hidden'
                >
                  <LogInIcon className='size-4' />
                  <span className='sr-only'>Login</span>
                </Link>
              </TooltipTrigger>
              <TooltipContent>Login</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Desktop Login Button */}
          <Link
            href='/login'
            className='bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors max-sm:hidden'
          >
            Login
          </Link>

          {/* Mobile Menu Dropdown */}
          <MenuDropdown
            align='end'
            navigationData={navigationData as ComponentProps<typeof MenuDropdown>['navigationData']}
            trigger={
              <Button
                variant='outline'
                size='icon'
                className='rounded-full lg:hidden'
              >
                <MenuIcon className='size-4' />
                <span className='sr-only'>Menu</span>
              </Button>
            }
          />
        </div>
      </div>
    </header>
  )
}

export default HeaderMenu
