"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/lib/assets/Logo";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { Nav } from "@/content/nav";

/* CMP-08 — MobileMenu. Drawer accesible sobre Radix Dialog (focus trap, Esc y
   cierre por overlay los provee Radix), animado con spring de Framer Motion
   (ANM-04: translateX 100% → 0). `forceMount` + AnimatePresence permiten animar
   también la SALIDA antes de que Radix desmonte el portal. Bajo
   prefers-reduced-motion no hay traslación: el drawer sólo funde por opacidad
   (mismo criterio que Modal/ANM-05). */
export function MobileMenu({ nav, whatsappUrl }: { nav: Nav; whatsappUrl: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const reduced = useReducedMotion() ?? false;

  // Bajo reduced-motion el drawer aparece/desaparece sin desplazarse (sólo fade).
  const drawerMotion = reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.2 },
      }
    : {
        initial: { x: "100%" },
        animate: { x: 0 },
        exit: { x: "100%" },
        transition: { type: "spring" as const, stiffness: 320, damping: 34 },
      };

  const linkBase =
    "block rounded-md px-3 transition-colors duration-base hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          // TXT-138
          aria-label="Abrir menú"
          aria-expanded={open}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground transition-colors duration-base hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </Dialog.Trigger>

      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-overlay bg-background/70 backdrop-blur"
              />
            </Dialog.Overlay>

            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                {...drawerMotion}
                className="fixed inset-y-0 right-0 z-modal flex w-full max-w-xs flex-col gap-6 border-l border-border bg-background p-6 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <Dialog.Title asChild>
                    <span className="inline-flex">
                      <Logo />
                    </span>
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      // TXT-139
                      aria-label="Cerrar menú"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground transition-colors duration-base hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <ul className="flex flex-col gap-1">
                  {nav.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={close}
                        className={`${linkBase} py-3 text-base font-medium text-foreground`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <ul className="flex flex-col gap-1 border-t border-border pt-4">
                  {nav.legales.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={close}
                        className={`${linkBase} py-2 text-sm text-muted-foreground`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex items-center gap-2">
                  <Button asChild className="flex-1">
                    <a href={whatsappUrl} target="_blank" rel="noreferrer">
                      {nav.ctaWhatsapp}
                    </a>
                  </Button>
                  <ThemeToggle />
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
