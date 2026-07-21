"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/lib/assets/Logo";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { MobileMenu } from "@/components/ui/MobileMenu";
import { cn } from "@/lib/utils";
import type { Nav } from "@/content/nav";

/* Hoja client del NavShell: aplica el fondo con blur al scrollear y marca el
   link activo. Es el ÚNICO límite de cliente del navbar (NavShell es RSC). */
function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [threshold]);
  return scrolled;
}

const normalize = (p: string) => (p === "/" ? "/" : p.replace(/\/+$/, ""));

export function NavScroll({ nav, whatsappUrl }: { nav: Nav; whatsappUrl: string }) {
  const scrolled = useScrolled();
  const pathname = usePathname();

  return (
    <header
      className={cn(
        "sticky top-0 z-sticky border-b transition-colors duration-base",
        scrolled
          ? "border-border bg-background/80 backdrop-blur"
          : "border-transparent bg-transparent",
      )}
    >
      {/* TXT-140 */}
      <nav
        aria-label="Navegación"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-8"
      >
        <Link
          href="/"
          aria-label={nav.items[0]?.label}
          className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Logo />
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {nav.items.map((item) => {
            const active =
              !item.href.includes("#") && normalize(pathname) === normalize(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors duration-base hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              {nav.ctaWhatsapp}
            </a>
          </Button>
          <ThemeToggle />
          <div className="md:hidden">
            <MobileMenu nav={nav} whatsappUrl={whatsappUrl} />
          </div>
        </div>
      </nav>
    </header>
  );
}
