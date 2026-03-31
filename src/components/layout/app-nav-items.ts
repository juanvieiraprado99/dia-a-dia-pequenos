import type { LucideIcon } from "lucide-react";
import { Gift, Home, LayoutDashboard, Users, UsersRound } from "lucide-react";

export type AppNavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
};

export const appNavItems: AppNavItem[] = [
  { href: "/home", label: "Início", Icon: Home },
  { href: "/familia", label: "Família", Icon: UsersRound },
  { href: "/children", label: "Filhos", Icon: Users },
  { href: "/rewards", label: "Recompensas", Icon: Gift },
  { href: "/dashboard", label: "Painel", Icon: LayoutDashboard },
];
