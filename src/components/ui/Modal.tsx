"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { spring } from "@/lib/motion";

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  trigger?: ReactNode;
  children: ReactNode;
};

/* CMP-04 — Modal reusable sobre Radix Dialog (focus trap, Esc, cierre por
   overlay y restauración de foco los da Radix). ANM-05: entra con spring
   scale 0.96→1 + fade; bajo prefers-reduced-motion sólo fade (scale fijo en 1).
   `forceMount` + AnimatePresence permiten animar también la SALIDA. La barra Z
   usa los tokens semánticos z-overlay / z-modal. Centrado sin valores
   arbitrarios: inset-x-4 + mx-auto (margen mobile) y -translate-y-1/2 en el eje
   vertical (propiedad CSS `translate`, independiente del `transform` de Framer,
   así ambos componen sin pisarse). */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  trigger,
  children,
}: ModalProps) {
  const reduced = useReducedMotion();
  const hiddenScale = reduced ? 1 : 0.96;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger ? <Dialog.Trigger asChild>{trigger}</Dialog.Trigger> : null}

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

            <Dialog.Content
              asChild
              forceMount
              // Con descripción, Radix la asocia sola; sin ella, undefined
              // silencia el warning de "missing Description".
              {...(description ? {} : { "aria-describedby": undefined })}
            >
              <motion.div
                initial={{ opacity: 0, scale: hiddenScale }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: hiddenScale }}
                transition={spring.modalMenu}
                className="fixed inset-x-4 top-1/2 z-modal mx-auto flex max-h-screen w-full max-w-md -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-lg border border-border bg-popover p-6 text-popover-foreground shadow-lg focus:outline-none"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <Dialog.Title className="text-h3 text-foreground">
                      {title}
                    </Dialog.Title>
                    {description ? (
                      <Dialog.Description className="text-sm text-muted-foreground">
                        {description}
                      </Dialog.Description>
                    ) : null}
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Cerrar"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-base hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
