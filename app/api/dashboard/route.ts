import { NextRequest, NextResponse } from "next/server";
import { resolveSession } from "@/lib/shopify";
import { isMockMode, normalizeShopDomain } from "@/lib/utils";
import { getDashboardData } from "@/services/dashboard";
import { ShopifyScopeError } from "@/services/shopify/products";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const shop = request.nextUrl.searchParams.get("shop");

  if (!shop && !isMockMode()) {
    return NextResponse.json({ error: "Missing shop" }, { status: 400 });
  }

  const shopDomain = shop ? normalizeShopDomain(shop) : "demo-store.myshopify.com";
  const session = await resolveSession(shopDomain);

  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const data = await getDashboardData(session, shopDomain);
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof ShopifyScopeError) {
      return NextResponse.json(
        {
          error: error.message,
          code: "SCOPE_ERROR",
          reinstallUrl: `/api/auth?shop=${encodeURIComponent(shopDomain)}`,
        },
        { status: 403 }
      );
    }
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load dashboard" },
      { status: 500 }
    );
  }
}
