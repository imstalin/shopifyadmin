import { NextRequest, NextResponse } from "next/server";
import { resolveSession } from "@/lib/shopify";
import { isMockMode, normalizeShopDomain } from "@/lib/utils";
import { getBillingStatus } from "@/services/billing";

export const dynamic = "force-dynamic";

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

  const status = await getBillingStatus(session, shopDomain);
  return NextResponse.json(status);
}
