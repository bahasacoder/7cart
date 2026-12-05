import Image from "next/image";
import Link from "next/link";
import { LogIn, Menu } from "lucide-react";
import { ReactNode } from "react";
import {
  Sheet,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetContent,
  SheetDescription,
  SheetClose,
} from "../ui/sheet";
import { buttonVariants } from "../ui/button";
import { cn } from "@/lib/utils";
import PbcLogo from "@/public/pbc-logo.svg";

export type NavigationItem = {
  title: string;
  href: string;
};

export type NavigationSection = {
  title: string;
  icon?: ReactNode;
} & (
  | {
      items: NavigationItem[];
      href?: never;
    }
  | {
      items?: never;
      href: string;
    }
);

const defaultNavigationData: NavigationSection[] = [
  { title: "Beranda", href: "/" },
  { title: "Produk", href: "/products" },
];

interface MobileNavigationProps {
  navigationData?: NavigationSection[];
}

export default function MobileNavigation({
  navigationData = defaultNavigationData,
}: MobileNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 z-50 w-full bg-white shadow-md lg:hidden">
      <div className="flex items-center justify-around py-2">
        <Sheet>
          {/* Menggunakan buttonVariants langsung agar tidak terjadi nested <button> */}
          <SheetTrigger
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "hover:bg-accent/60 size-9 shrink-0 rounded-full"
            )}
            aria-label="Buka menu navigasi"
          >
            <Menu className="size-5" />
          </SheetTrigger>

          <SheetContent
            side="left"
            className="flex w-[290px] flex-col justify-between p-0 sm:w-[340px]"
          >
            <div className="flex flex-1 flex-col overflow-hidden">
              <SheetHeader className="border-b border-border/60 px-6 py-5 text-left">
                <SheetTitle className="flex items-center gap-3">
                  <div className="bg-primary/10 ring-primary/20 flex size-9 items-center justify-center rounded-xl ring-1">
                    <Image
                      src={PbcLogo}
                      alt="PasarBone Logo"
                      width={28}
                      height={28}
                      className="size-7 object-contain"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-primary text-lg font-bold tracking-tight">
                      PasarBone
                    </span>
                    <span className="text-muted-foreground text-[11px] font-normal">
                      Produk Segar &amp; Berkualitas
                    </span>
                  </div>
                </SheetTitle>
                <div className="sr-only">
                  <SheetDescription>
                    Menu navigasi utama PasarBone
                  </SheetDescription>
                </div>
              </SheetHeader>

              {/* Mobile Links */}
              <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-5">
                {navigationData.map((item) =>
                  item.href !== undefined ? (
                    <SheetClose
                      key={item.title}
                      render={
                        <Link
                          href={item.href}
                          className="hover:bg-accent/70 hover:text-primary flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors"
                        />
                      }
                    >
                      {item.icon}
                      <span>{item.title}</span>
                    </SheetClose>
                  ) : (
                    <div key={item.title} className="pt-2 pb-1">
                      <p className="text-muted-foreground/80 flex items-center gap-2 px-3.5 pb-1.5 text-[11px] font-semibold tracking-wider uppercase">
                        {item.icon}
                        <span>{item.title}</span>
                      </p>
                      <div className="border-border/60 ml-3.5 space-y-1 border-l pl-3">
                        {item.items?.map((subItem) => (
                          <SheetClose
                            key={subItem.title}
                            render={
                              <Link
                                href={subItem.href}
                                className="text-muted-foreground hover:bg-accent/70 hover:text-primary block rounded-lg px-3 py-2 text-sm transition-colors"
                              />
                            }
                          >
                            {subItem.title}
                          </SheetClose>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </nav>
            </div>

            {/* Mobile Drawer Footer */}
            <div className="bg-muted/30 border-t border-border/60 p-4">
              <SheetClose
                render={
                  <Link
                    href="/login"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-medium shadow-xs transition-all"
                  />
                }
              >
                <LogIn className="size-4" />
                Masuk ke Akun
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
