"use client";

import { Navigation } from "@shopify/polaris";
import {
  HomeIcon,
  ChatIcon,
  ProductIcon,
  TargetIcon,
  SettingsIcon,
  CashDollarIcon,
} from "@shopify/polaris-icons";
import { usePathname } from "next/navigation";
import { useShop } from "@/lib/hooks/useShop";

export function AppNavigation() {
  const pathname = usePathname();
  const { queryString } = useShop();
  const qs = queryString ? `?${queryString}` : "";

  return (
    <Navigation location={pathname}>
      <Navigation.Section
        title="AI Admin Copilot"
        items={[
          { url: `/dashboard${qs}`, label: "Dashboard", icon: HomeIcon, selected: pathname === "/dashboard" },
          { url: `/chat${qs}`, label: "AI Chat", icon: ChatIcon, selected: pathname === "/chat" },
          { url: `/issues${qs}`, label: "Product Issues", icon: ProductIcon, selected: pathname === "/issues" },
          { url: `/actions${qs}`, label: "Action Center", icon: TargetIcon, selected: pathname === "/actions" },
          { url: `/pricing${qs}`, label: "Pricing", icon: CashDollarIcon, selected: pathname === "/pricing" },
          { url: `/settings${qs}`, label: "Settings", icon: SettingsIcon, selected: pathname === "/settings" },
        ]}
      />
    </Navigation>
  );
}
