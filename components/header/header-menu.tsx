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
import { useRouter } from 'next/navigation'
import Link from 'next/link';import {
  CreditCardIcon,
  LogInIcon,
  MenuIcon,
  MinusIcon,
  PlusIcon,
  PrinterIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  Trash2Icon,
  User, LogOut,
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
import { formatIDR } from '@/lib/functions/generalApp';
import { removeItemFromCart, onUpdateQuantity, increaseQuantity, decreaseQuantity, clearCart } from '@/lib/features/cart/cartSlice';
import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import { logoutCustomer } from '@/lib/features/customer/customerSlice';
import RegisterCustomerDialog from "@/components/RegisterCustomerDialog"
import SearchDialogButton from "@/components/SearchDialogButton";
import { unique } from 'next/dist/build/utils';

type HeaderProps = {
  navigationData: NavigationSection[]
  className?: string
}

const HeaderMenu = ({ navigationData, className }: HeaderProps) => {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items) ?? [];
  const checkedItems = useAppSelector((state) => state.checkout.items) ?? [];
  const [mounted, setMounted] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const { isRegistered, currentCustomer, level } = useAppSelector(
    (state) => state.customer
  );
  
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

  // Derive display name and initials from customerSlice
  const firstName = currentCustomer?.firstName?.trim() ?? '';
  const lastName = currentCustomer?.lastName?.trim() ?? '';
  const fullName =
    [firstName, lastName].filter(Boolean).join(' ') ||
    currentCustomer?.uniqueName ||
    'Pelanggan';

  const initials = fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const avatarUrl = currentCustomer?.avatar ? String(currentCustomer.avatar) : ''

  const showCustomerUI = mounted && isRegistered && currentCustomer;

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
    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
      {/* Search Dialog Icon */}
      <SearchDialogButton />

      <TooltipProvider>
        {/* Cart Button */}
        <Tooltip>
          <TooltipTrigger
            type="button"
            onClick={() => router.push('/cart')}
            aria-label="Cart"
            className="border-input bg-background hover:bg-accent hover:text-accent-foreground relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border shadow-xs transition-colors"
          >
            <ShoppingCartIcon className="size-4" />
            <span className="sr-only">Cart</span>
            {mounted && displayCountCart > 0 && (
              <span className="bg-primary text-primary-foreground ring-background absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full text-[9px] font-bold ring-2 sm:-top-1.5 sm:-right-1.5 sm:size-5 sm:text-[10px]">
                {displayCountCart > 99 ? '99+' : displayCountCart}
              </span>
            )}
          </TooltipTrigger>
          <TooltipContent>Cart</TooltipContent>
        </Tooltip>

        {/* Checkout Button */}
        <Tooltip>
          <TooltipTrigger
            type="button"
            onClick={() => router.push('/checkout')}
            aria-label="Checkout"
            className="border-input bg-background hover:bg-accent hover:text-accent-foreground relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border shadow-xs transition-colors"
          >
            <CreditCardIcon className="size-4" />
            <span className="sr-only">Checkout</span>
            {mounted && displayCountCheckout > 0 && (
              <span className="bg-primary text-primary-foreground ring-background absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full text-[9px] font-bold ring-2 sm:-top-1.5 sm:-right-1.5 sm:size-5 sm:text-[10px]">
                {displayCountCheckout > 99 ? '99+' : displayCountCheckout}
              </span>
            )}
          </TooltipTrigger>
          <TooltipContent>Checkout</TooltipContent>
        </Tooltip>

        {/* Invoice Print Button */}
        <Tooltip>
          <TooltipTrigger
            type="button"
            onClick={() => router.push('/invoices')}
            aria-label="Invoice Print"
            className="border-input bg-background hover:bg-accent hover:text-accent-foreground relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border shadow-xs transition-colors"
          >
            <PrinterIcon className="size-4" />
            <span className="sr-only">Invoice Print</span>
            {mounted && displayCountInvoice > 0 && (
              <span className="bg-primary text-primary-foreground ring-background absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full text-[9px] font-bold ring-2 sm:-top-1.5 sm:-right-1.5 sm:size-5 sm:text-[10px]">
                {displayCountInvoice > 99 ? '99+' : displayCountInvoice}
              </span>
            )}
          </TooltipTrigger>
          <TooltipContent>Invoice Print</TooltipContent>
        </Tooltip>

        {/* Unified Login Button (Icon on Mobile, Pill on Desktop) */}
        
        {!showCustomerUI && (
          <Tooltip>
            <TooltipTrigger
              type="button"
              onClick={() => setIsRegisterOpen(true)}
              aria-label="Login"
              className="hidden sm:inline-flex bg-primary text-primary-foreground hover:bg-primary/90 shrink-0 items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors"
            >
              <span>Login</span>
            </TooltipTrigger>
            <TooltipContent>Login</TooltipContent>
          </Tooltip>
        )}
      </TooltipProvider>

      {/* Logged-In Customer Profile Icon + Hover/Tap Logout Dropdown */}
      {showCustomerUI && currentCustomer && (
        <div className="group relative inline-flex shrink-0 items-center">
          <Link
            href="/profile"
            title={`${String(currentCustomer.name)} (${level})`}
            aria-label={`Customer profile: ${String(currentCustomer.name)} (${level})`}
            className="bg-primary/10 text-primary hover:bg-primary/20 relative inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors"
          >
            <User className="size-4 sm:size-5" />
            <span
              className="ring-background absolute right-0 bottom-0 block size-2.5 rounded-full bg-amber-500 ring-2"
              aria-hidden="true"
            />
          </Link>

          {/* Dropdown Menu */}
          <div className="invisible absolute top-full right-0 z-50 pt-2 opacity-0 transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
            <div className="border-border bg-popover text-popover-foreground min-w-[160px] rounded-xl border p-1.5 shadow-lg">
              <div className="border-border mb-1 border-b px-2.5 py-1.5">
                <p className="truncate text-xs font-semibold">
                  {String(fullName)}
                </p>
                <p className="text-muted-foreground text-[11px]">Level: {level}</p>
              </div>

              <button
                type="button"
                onClick={() => dispatch(logoutCustomer())}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
              >
                <LogOut className="size-3.5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <RegisterCustomerDialog
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />

      {/* Mobile Menu Dropdown */}
      <MenuDropdown
        align="end"
        navigationData={
          navigationData as ComponentProps<typeof MenuDropdown>['navigationData']
        }
        trigger={
          <Button
            variant="outline"
            size="icon"
            className="size-9 shrink-0 rounded-full transition-all duration-150 hover:border-emerald-500/50 hover:bg-emerald-50/60 hover:text-emerald-600 active:scale-90 data-[state=open]:scale-95 data-[state=open]:border-emerald-600 data-[state=open]:bg-emerald-600 data-[state=open]:text-white data-[state=open]:ring-4 data-[state=open]:ring-emerald-500/20 lg:hidden dark:hover:border-emerald-400/50 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400 dark:data-[state=open]:border-emerald-500 dark:data-[state=open]:bg-emerald-500 dark:data-[state=open]:text-zinc-950 dark:data-[state=open]:ring-emerald-400/20"
          >
            <MenuIcon className="size-4 transition-transform duration-200 [[data-state=open]>&]:rotate-90" />
            <span className="sr-only">Menu</span>
          </Button>
        }
      />

    </div>
    </div>
    </header>
  )
}

export default HeaderMenu
