'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'

import { ChevronRightIcon, CircleSmallIcon } from 'lucide-react'

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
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
}

const MenuDropdown = ({ trigger, navigationData, align = 'start' }: Props) => {
  return (
    <DropdownMenu>
      {/* Gunakan render prop jika trigger berupa komponen <Button> */}
      <DropdownMenuTrigger render={trigger as React.ReactElement} />      
        <DropdownMenuContent className='w-56' align={align}>
          {navigationData.map((navItem) => {
            if (navItem.href) {
              return (
                <DropdownMenuItem
                  key={navItem.title}
                  render={<Link href={navItem.href} />}
                >
                  {navItem.icon}
                  <span>{navItem.title}</span>
                </DropdownMenuItem>
              )
            }

            return (
              <Collapsible key={navItem.title}>
                <DropdownMenuGroup>
                  <CollapsibleTrigger className='hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground flex w-full cursor-default items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-hidden select-none'>
                    {navItem.icon}
                    <span className='flex-1'>{navItem.title}</span>
                    <ChevronRightIcon className='shrink-0 transition-transform [[data-state="open"]>&]:rotate-90' />
                  </CollapsibleTrigger>
                  <CollapsibleContent className='pl-2'>
                    {navItem.items?.map((item) => (
                      <DropdownMenuItem
                        key={item.title}
                        render={<Link href={item.href} />}
                      >
                        <CircleSmallIcon />
                        <span>{item.title}</span>
                      </DropdownMenuItem>
                    ))}
                  </CollapsibleContent>
                </DropdownMenuGroup>
              </Collapsible>
            )
          })}
        </DropdownMenuContent>

    </DropdownMenu>
  )
}

export default MenuDropdown
