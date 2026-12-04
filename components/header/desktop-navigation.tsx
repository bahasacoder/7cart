import Link from 'next/link'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import { cn } from '@/lib/utils'

export type NavigationItem = {
  title: string
  href: string
  description?: string
}

export type NavigationSection = {
  title: string
  href?: string
  items?: NavigationItem[]
}

type MenuNavigationProps = {
  navigationData: NavigationSection[]
  className?: string
}

const MenuNavigation = ({ navigationData, className }: MenuNavigationProps) => {
  return (
    <NavigationMenu className={cn('max-w-full', className)}>
      <NavigationMenuList className='flex-nowrap items-center justify-start gap-0.5 xl:gap-1'>
        {navigationData.map((navItem) => {
          if (navItem.href) {
            return (
              <NavigationMenuItem key={navItem.title}>
                <Link
                  href={navItem.href}
                  className={cn(
                    navigationMenuTriggerStyle(),
                    'text-muted-foreground hover:text-primary dark:hover:bg-accent/50 h-9 bg-transparent px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors xl:px-3.5 xl:text-base'
                  )}
                >
                  {navItem.title}
                </Link>
              </NavigationMenuItem>
            )
          }

          return (
            <NavigationMenuItem key={navItem.title}>
              <NavigationMenuTrigger className='dark:data-[state=open]:hover:bg-accent/50 text-muted-foreground hover:text-primary dark:hover:bg-accent/50 h-9 bg-transparent px-2.5 py-1.5 text-sm font-medium whitespace-nowrap xl:px-3.5 xl:text-base [&>svg]:ml-1 [&>svg]:size-3.5 xl:[&>svg]:size-4'>
                {navItem.title}
              </NavigationMenuTrigger>

              <NavigationMenuContent className='data-[motion=from-start]:slide-in-from-left-30! data-[motion=to-start]:slide-out-to-left-30! data-[motion=from-end]:slide-in-from-right-30! data-[motion=to-end]:slide-out-to-right-30!'>
                <ul className='grid w-max max-w-[300px] min-w-[200px] gap-1 p-2 sm:min-w-[220px]'>
                  {navItem.items?.map((item) => (
                    <li key={item.title}>
                      <Link
                        href={item.href}
                        className='hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground block space-y-1 rounded-md p-2.5 text-sm leading-none no-underline transition-colors outline-none select-none'
                      >
                        <div className='font-medium leading-snug'>
                          {item.title}
                        </div>
                        {item.description && (
                          <p className='text-muted-foreground line-clamp-2 text-xs leading-snug'>
                            {item.description}
                          </p>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          )
        })}
      </NavigationMenuList>
    </NavigationMenu>
  )
}

export default MenuNavigation
