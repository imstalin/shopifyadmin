import { NextRequest, NextResponse } from "next/server";
import { resolveSession, getOrCreateShop } from "@/lib/shopify";
import { isMockMode, normalizeShopDomain } from "@/lib/utils";
import { fetchProducts } from "@/services/shopify/products";
import { detectProductIssues } from "@/services/issues/detector";
import { getProductIssuesForShop } from "@/services/dashboard";

export async function GET(request: NextRequest) {
  const shop = request.nextUrl.searchParams.get("shop");
  const shopDomain = shop
    ? normalizeShopDomain(shop)
    : isMockMode()
      ? "demo-store.myshopify.com"
      : null;

  if (!shopDomain) {
    return NextResponse.json({ error: "Missing shop" }, { status: 400 });
  }

  const session = await resolveSession(shopDomain);
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const shopRecord = await getOrCreateShop(shopDomain);
  const products = await fetchProducts(session);
  const liveIssues = detectProductIssues(products);
  const dbIssues = await getProductIssuesForShop(shopRecord.id);

  return NextResponse.json({
    products,
    issues: liveIssues,
    dbIssues,
  });
}
