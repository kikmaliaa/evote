import { Home, ShoppingBag, Trophy, Users } from "lucide-react";

export const NAV_LINKS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/kandidat", label: "Kandidat", icon: Users },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/toko", label: "Beli Vote", icon: ShoppingBag },
] as const;

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
