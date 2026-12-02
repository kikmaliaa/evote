"use client";

import Link from "next/link";
import { useTransition } from "react";
import { LayoutDashboard, Loader2, LogOut, Wallet } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/features/auth/actions";
import { initials } from "@/features/candidates/utils";
import { ThemeMenuItem } from "./theme-toggle";
import type { CurrentUser } from "@/features/auth/queries";

export function UserMenu({ user }: { user: CurrentUser }) {
  const [pending, startTransition] = useTransition();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        aria-label="Menu akun"
      >
        <Avatar>
          {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
          <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          <p className="truncate">{user.name}</p>
          <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/wallet">
            <Wallet /> Vote Wallet
          </Link>
        </DropdownMenuItem>
        {user.role === "admin" && (
          <DropdownMenuItem asChild>
            <Link href="/admin">
              <LayoutDashboard /> Dashboard Admin
            </Link>
          </DropdownMenuItem>
        )}
        <ThemeMenuItem className="sm:hidden" />
        <DropdownMenuSeparator />
        {/* Bukan <form> di dalam item: Radix menutup menu (dan melepas form) sebelum submit terkirim. */}
        <DropdownMenuItem
          disabled={pending}
          onSelect={(e) => {
            e.preventDefault(); // biarkan menu terbuka sampai proses keluar selesai
            startTransition(async () => {
              await signOut();
            });
          }}
        >
          {pending ? <Loader2 className="animate-spin" /> : <LogOut />} {pending ? "Keluar…" : "Keluar"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
