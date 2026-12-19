'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRightIcon, CircleSmallIcon, LogInIcon } from 'lucide-react'

import RegisterCustomerDialog from '@/components/RegisterCustomerDialog'
import { useAppSelector } from '@/redux/hooks'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

export type NavigationItem = {
  title: string
  href: string
}

export type NavigationSection = {
  title: string
  icon?: ReactNode
} & (
  | {
      items: NavigationItem[]
      href?: never
    }
  | {
      items?: never
      href: string
    }
)

type Props = {
  trigger: ReactNode
  navigationData: NavigationSection[]
  align?: 'center' | 'end' | 'start'
  onLoginClick?: () => void
}

const MenuDropdown = ({
  trigger,
  navigationData,
  align = 'start',
  onLoginClick
}: Props) => {
  const pathname = usePathname()
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const { isRegistered } = useAppSelector((state) => state.customer)

  const handleLoginAction = () => {
    if (onLoginClick) {
      onLoginClick()
    } else {
      setIsRegisterOpen(true)
    }
  }

  return (
    <>
      <RegisterCustomerDialog
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />

      <DropdownMenu>
        <DropdownMenuTrigger render={trigger as React.ReactElement} />
        <DropdownMenuContent className='w-56' align={align}>
          {navigationData.map((navItem) => {
            if (navItem.href) {
              const isActive = pathname === navItem.href
              return (
                <DropdownMenuItem
                  key={navItem.title}
                  render={<Link href={navItem.href} />}
                  className={`cursor-pointer transition-all active:scale-[0.98] ${
                    isActive
                      ? 'bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                      : ''
                  }`}
                >
                  {navItem.icon}
                  <span>{navItem.title}</span>
                </DropdownMenuItem>
              )
            }

            const hasActiveChild = navItem.items?.some((item) => pathname === item.href)

            return (
              <Collapsible key={navItem.title} defaultOpen={hasActiveChild}>
                <DropdownMenuGroup>
                  <CollapsibleTrigger
                    className={`hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-hidden select-none transition-all active:scale-[0.98] ${
                      hasActiveChild
                        ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                        : ''
                    }`}
                  >
                    {navItem.icon}
                    <span className='flex-1'>{navItem.title}</span>
                    <ChevronRightIcon className='shrink-0 transition-transform duration-200 [[data-state="open"]>&]:rotate-90' />
                  </CollapsibleTrigger>
                  <CollapsibleContent className='pl-2'>
                    {navItem.items?.map((item) => {
                      const isItemActive = pathname === item.href
                      return (
                        <DropdownMenuItem
                          key={item.title}
                          render={<Link href={item.href} />}
                          className={`cursor-pointer transition-all active:scale-[0.98] ${
                            isItemActive
                              ? 'bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                              : ''
                          }`}
                        >
                          <CircleSmallIcon
                            className={
                              isItemActive
                                ? 'fill-emerald-600 text-emerald-600 dark:fill-emerald-400 dark:text-emerald-400'
                                : ''
                            }
                          />
                          <span>{item.title}</span>
                        </DropdownMenuItem>
                      )
                    })}
                  </CollapsibleContent>
                </DropdownMenuGroup>
              </Collapsible>
            )
          })}

          {/* Mobile-only Login Button (Hidden if customer is already logged in) */}
          {!isRegistered && (
            <div className='lg:hidden'>
              <DropdownMenuSeparator />
              <div className='p-1'>
                <DropdownMenuItem
                  onClick={handleLoginAction}
                  className='w-full cursor-pointer justify-center rounded-md bg-emerald-600 px-3 py-2 font-semibold text-white transition-all hover:bg-emerald-500 hover:text-white focus:bg-emerald-500 focus:text-white data-[highlighted]:bg-emerald-500 data-[highlighted]:text-white active:scale-[0.97] dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:hover:text-zinc-950 dark:focus:bg-emerald-400 dark:focus:text-zinc-950 dark:data-[highlighted]:bg-emerald-400 dark:data-[highlighted]:text-zinc-950'
                >
                  <LogInIcon className='mr-1.5 h-4 w-4' />
                  <span>Login</span>
                </DropdownMenuItem>
              </div>
            </div>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

export default MenuDropdown
