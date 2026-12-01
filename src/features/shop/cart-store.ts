"use client";

import { useSyncExternalStore } from "react";

/**
 * Keranjang disimpan di localStorage dan HANYA berisi product_id + qty.
 * Harga/bonus vote selalu diambil dari DB (tampilan) dan dihitung ulang di server (checkout).
 */
export type CartLine = { productId: string; qty: number };

const KEY = "evote-cart-v1";
export const MAX_QTY = 100;
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cache: CartLine[] | null = null;

function read(): CartLine[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed)
      ? parsed.filter(
          (l): l is CartLine =>
            typeof l?.productId === "string" && Number.isInteger(l?.qty) && l.qty > 0 && l.qty <= MAX_QTY,
        )
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(lines: CartLine[]) {
  cache = lines;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* storage penuh / diblokir: keranjang tetap jalan di memori */
  }
  listeners.forEach((l) => l());
}

export const cart = {
  add(productId: string, qty = 1) {
    const lines = read();
    const found = lines.find((l) => l.productId === productId);
    write(
      found
        ? lines.map((l) => (l.productId === productId ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
        : [...lines, { productId, qty: Math.min(MAX_QTY, qty) }],
    );
  },
  setQty(productId: string, qty: number) {
    if (qty <= 0) return cart.remove(productId);
    write(read().map((l) => (l.productId === productId ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)));
  },
  remove(productId: string) {
    write(read().filter((l) => l.productId !== productId));
  },
  clear() {
    write([]);
  },
};

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage); // sinkron antar-tab
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function useCartCount() {
  return useCart().reduce((n, l) => n + l.qty, 0);
}
