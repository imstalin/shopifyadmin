"use client";

import { ReactNode, useMemo } from "react";
import { useShop } from "@/lib/hooks/useShop";

/**
 * App Bridge v4 uses the CDN script + meta tag approach for embedded apps.
 * This component injects required meta when running inside Shopify Admin.
 */
export function AppBridgeProvider({ children }: { children: ReactNode }) {
  const { apiKey, host, shop } = useShop();

  const bridgeConfig = useMemo(() => {
    if (!apiKey || !host) return null;
    return { apiKey, host, shop };
  }, [apiKey, host, shop]);

  if (!bridgeConfig) {
    return <>{children}</>;
  }

  return (
    <>
      <meta name="shopify-api-key" content={bridgeConfig.apiKey} />
      <script src="https://cdn.shopify.com/shopifycloud/app-bridge.js" async />
      {children}
    </>
  );
}
