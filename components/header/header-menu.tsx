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
  PrinterIcon,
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
import SearchDialogButton from "@/components/SearchDialogButton";

type HeaderProps = {
  navigationData: NavigationSection[]
  className?: string
}

const HeaderMenu = ({ navigationData, className }: HeaderProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items) ?? [];
  const checkedItems = useAppSelector((state) => state.checkout.items) ?? [];
  const [mounted, setMounted] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  
  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0)
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])
  
  const totalItemsCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );
  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.hargaItem) || 0) * item.quantity,
    0
  )

  // 1. Tambahkan state ini di bagian atas komponen StickyMenu / Header Anda:

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const totalItemsCheckout = checkedItems.reduce((acc: number, item) => {
        return acc + Number(item.quantity ?? 0);
      }, 0);
  const displayCountCart = isMounted ? totalItemsCount : 0;
  const displayCountCheckout = isMounted ? totalItemsCheckout : 0;
  // invoiceSlice.ts
   // Mengambil state.invoice.items dengan fallback array kosong
  const invoiceItems = useAppSelector((state) => state.invoice?.items) ?? [];
  const displayCountInvoice = isMounted ? invoiceItems.length : 0;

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
      <div className="flex items-center gap-3">
          {/* Ikon Search Dialog */}
          <SearchDialogButton />

          {/* Ikon Keranjang / Menu lainnya */}
        </div>
          <TooltipProvider>
            {/* Cart Button (Link) */}
           <Tooltip>
            <TooltipTrigger>
              <Link
                href="/cart"
                className="border-input bg-background hover:bg-accent hover:text-accent-foreground relative inline-flex size-9 items-center justify-center rounded-full border shadow-xs transition-colors"
              >
                <ShoppingCartIcon className="size-4" />
                <span className="sr-only">Cart</span>
                {displayCountCart > 0 && (
                  <span className="bg-primary text-primary-foreground ring-background absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full text-[10px] font-bold ring-2">
                    {displayCountCart > 99 ? "99+" : displayCountCart}
                  </span>
                )}
              </Link>
            </TooltipTrigger>
            <TooltipContent>Cart</TooltipContent>
          </Tooltip>
            {/* Checkout Button (Icon Only) */}
            <Tooltip>
              <TooltipTrigger>
                <Link
                  href="/checkout"
                  className="relative border-input bg-background hover:bg-accent hover:text-accent-foreground inline-flex size-9 items-center justify-center rounded-full border shadow-xs transition-colors"
                >
                  <CreditCardIcon className="size-4" />
                  <span className="sr-only">Checkout</span>
                  
                  {/* Only render the badge after client hydration completes */}
                  {mounted && displayCountCheckout > 0 && (
                    <span className="bg-primary text-primary-foreground ring-background absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full text-[10px] font-bold ring-2">
                      {displayCountCheckout > 99 ? "99+" : displayCountCheckout}
                    </span>
                  )}
                </Link>
              </TooltipTrigger>
              <TooltipContent>Checkout</TooltipContent>
            </Tooltip>
            {/* Invoice Print Button (Link) */}
            <Tooltip>
              <TooltipTrigger>
                <Link
                  href="/invoices"
                  className="border-input bg-background hover:bg-accent hover:text-accent-foreground relative inline-flex size-9 items-center justify-center rounded-full border shadow-xs transition-colors"
                >
                  <PrinterIcon className="size-4" />
                  <span className="sr-only">Invoice Print</span>

                  {displayCountInvoice > 0 && (
                    <span className="bg-primary text-primary-foreground ring-background absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full text-[10px] font-bold ring-2">
                      {displayCountInvoice > 99 ? "99+" : displayCountInvoice}
                    </span>
                  )}
                </Link>
              </TooltipTrigger>
              <TooltipContent>Invoice Print</TooltipContent>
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
