import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const ISSUE_LABELS: Record<string, string> = {
  MISSING_IMAGE: "Missing product image",
  MISSING_SEO_TITLE: "Missing SEO title",
  MISSING_SEO_DESCRIPTION: "Missing SEO description",
  LOW_INVENTORY: "Low inventory",
  DRAFT_PRODUCT: "Draft product",
  WEAK_TITLE: "Weak product title",
  MISSING_TAGS: "Missing tags",
};

export function normalizeShopDomain(shop: string): string {
  let domain = shop.trim().toLowerCase();

  if (!domain) {
    throw new Error("Shop domain is required");
  }

  if (!domain.includes(".")) {
    domain = `${domain}.myshopify.com`;
  }

  if (!domain.endsWith(".myshopify.com")) {
    throw new Error("Invalid shop domain. Use your-store.myshopify.com");
  }

  return domain;
}

export function getAppUrl(): string {
  const url =
    process.env.SHOPIFY_APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";

  return url.replace(/\/$/, "");
}

export function isMockMode(): boolean {
  return process.env.MOCK_MODE === "true" || process.env.NEXT_PUBLIC_MOCK_MODE === "true";
}

export function isBillingTestMode(): boolean {
  return process.env.BILLING_TEST_MODE === "true";
}

export function isBillingDevFallback(): boolean {
  return process.env.BILLING_DEV_FALLBACK === "true";
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
