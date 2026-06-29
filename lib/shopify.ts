import "@shopify/shopify-api/adapters/node";
import { shopifyApi, ApiVersion, Session } from "@shopify/shopify-api";
import { prisma } from "./prisma";
import { SHOPIFY_BILLING_CONFIG } from "./billing-plans";
import { getAppUrl, isMockMode, normalizeShopDomain } from "./utils";

const scopes = (process.env.SCOPES || "read_products,write_products,read_orders,read_inventory")
  .split(",")
  .map((s) => s.trim());

const appUrl = getAppUrl();

export const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY || "mock_api_key",
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "mock_api_secret",
  scopes,
  hostName: new URL(appUrl).hostname.replace(/^www\./, ""),
  hostScheme: new URL(appUrl).protocol.replace(":", "") as "http" | "https",
  apiVersion: ApiVersion.July25,
  isEmbeddedApp: true,
  billing: SHOPIFY_BILLING_CONFIG,
});

export async function getShopSession(shopDomain: string): Promise<Session | null> {
  const normalized = normalizeShopDomain(shopDomain);
  const shop = await prisma.shop.findUnique({ where: { shopDomain: normalized } });

  if (!shop?.accessToken) return null;

  return new Session({
    id: `offline_${normalized}`,
    shop: normalized,
    state: "",
    isOnline: false,
    accessToken: shop.accessToken,
    scope: shop.scope || scopes.join(","),
  });
}

export async function saveShopSession(
  shopDomain: string,
  accessToken: string,
  scope: string
): Promise<void> {
  const normalized = normalizeShopDomain(shopDomain);
  const resolvedScope = scope?.trim() || scopes.join(",");
  await prisma.shop.upsert({
    where: { shopDomain: normalized },
    create: {
      shopDomain: normalized,
      accessToken,
      scope: resolvedScope,
      isInstalled: true,
    },
    update: {
      accessToken,
      scope: resolvedScope,
      isInstalled: true,
    },
  });
}

export function getRequiredScopes(): string[] {
  return scopes;
}

export function hasProductReadScope(scopeString: string | null | undefined): boolean {
  const granted = (scopeString || scopes.join(",")).split(",").map((s) => s.trim());
  return granted.some((s) => s === "read_products" || s === "write_products");
}

export async function getOrCreateShop(shopDomain: string) {
  const normalized = normalizeShopDomain(shopDomain);
  return prisma.shop.upsert({
    where: { shopDomain: normalized },
    create: { shopDomain: normalized },
    update: {},
  });
}

export function getMockSession(shopDomain = "demo-store.myshopify.com"): Session {
  return new Session({
    id: `offline_${shopDomain}`,
    shop: shopDomain,
    state: "",
    isOnline: false,
    accessToken: "mock_token",
    scope: scopes.join(","),
  });
}

export async function resolveSession(shopDomain: string | null): Promise<Session | null> {
  if (isMockMode()) {
    return getMockSession(shopDomain || "demo-store.myshopify.com");
  }
  if (!shopDomain) return null;
  return getShopSession(shopDomain);
}
