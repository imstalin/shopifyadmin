"use client";

import { createContext, useContext, useMemo, ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { MOCK_SHOP_DOMAIN } from "@/lib/mock-data";

interface ShopContextValue {
  shop: string;
  host: string | null;
  apiKey: string;
  isMock: boolean;
  queryString: string;
}

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const shop = searchParams.get("shop") || MOCK_SHOP_DOMAIN;
  const host = searchParams.get("host");
  const isMock = process.env.NEXT_PUBLIC_MOCK_MODE === "true";

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (shop) params.set("shop", shop);
    if (host) params.set("host", host);
    return params.toString();
  }, [shop, host]);

  const value = useMemo(
    () => ({
      shop,
      host,
      apiKey: process.env.NEXT_PUBLIC_SHOPIFY_API_KEY || "",
      isMock,
      queryString,
    }),
    [shop, host, isMock, queryString]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
}

export function shopFetch(path: string, shop: string, options?: RequestInit) {
  const separator = path.includes("?") ? "&" : "?";
  return fetch(`${path}${separator}shop=${encodeURIComponent(shop)}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
}
