import {
  Search,
  ClipboardCheck,
  MessageCircle,
  RefreshCw,
  Eye,
  ShieldCheck,
  Car,
  Star,
  Sun,
  Moon,
  Menu,
  X,
  ChevronRight,
  Filter,
  type LucideIcon,
} from "lucide-react";

/* Whitelist de iconos lucide referenciables por nombre string desde
   src/content (CNT-07 steps.icono, CNT-08 features.icono). Import estático:
   un import() dinámico por string arbitrario podría romper el build (RUNBOOK
   del prompt 09). Nombre desconocido → fallback a Car, nunca crashea. */
const icons = {
  Search,
  ClipboardCheck,
  MessageCircle,
  RefreshCw,
  Eye,
  ShieldCheck,
  Car,
  Star,
  Sun,
  Moon,
  Menu,
  X,
  ChevronRight,
  Filter,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

export type IconProps = {
  name: string;
  className?: string;
};

export function Icon({ name, className }: IconProps) {
  const Cmp = icons[name as IconName] ?? Car;
  return <Cmp aria-hidden="true" className={className} />;
}
