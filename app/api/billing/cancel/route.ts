import { NextRequest, NextResponse } from "next/server";
import { resolveSession } from "@/lib/shopify";
import { isMockMode, normalizeShopDomain } from "@/lib/utils";
import { cancelSubscription } from "@/services/billing";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { shop: shopParam } = body;

  const shopDomain = shopParam
    ? normalizeShopDomain(shopParam)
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

  try {
    const status = await cancelSubscription(session, shopDomain);
    return NextResponse.json(status);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cancel failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
