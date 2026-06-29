"use client";

import { AppProvider as PolarisAppProvider, Frame, Spinner, InlineStack } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import "@shopify/polaris/build/esm/styles.css";
import { ReactNode, Suspense } from "react";
import { ShopProvider } from "@/lib/hooks/useShop";
import { AppNavigation } from "@/components/Navigation";
import { AppBridgeProvider } from "@/components/AppBridgeProvider";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <PolarisAppProvider i18n={enTranslations}>
      <Suspense
        fallback={
          <Frame>
            <InlineStack align="center">
              <Spinner accessibilityLabel="Loading" size="large" />
            </InlineStack>
          </Frame>
        }
      >
        <ShopProvider>
          <AppBridgeProvider>
            <Frame navigation={<AppNavigation />}>{children}</Frame>
          </AppBridgeProvider>
        </ShopProvider>
      </Suspense>
    </PolarisAppProvider>
  );
}
