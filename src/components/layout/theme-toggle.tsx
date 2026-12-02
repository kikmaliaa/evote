"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn("text-krem hover:bg-white/10 hover:text-emas", className)}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Ganti mode terang/gelap"
    >
      <Sun className="size-5 dark:hidden" aria-hidden />
      <Moon className="hidden size-5 dark:block" aria-hidden />
    </Button>
  );
}

/** Versi item menu (dipakai di menu avatar pada layar kecil supaya header tidak sesak). */
export function ThemeMenuItem({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    <DropdownMenuItem
      className={className}
      onSelect={(e) => {
        e.preventDefault();
        setTheme(dark ? "light" : "dark");
      }}
    >
      {dark ? <Sun /> : <Moon />} {dark ? "Mode terang" : "Mode gelap"}
    </DropdownMenuItem>
  );
}
