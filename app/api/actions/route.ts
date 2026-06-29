import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveSession, getOrCreateShop } from "@/lib/shopify";
import { isMockMode, normalizeShopDomain } from "@/lib/utils";
import { trackBehaviorEvent } from "@/services/behavior/tracker";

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

  const shopRecord = await getOrCreateShop(shopDomain);
  const actions = await prisma.recommendedAction.findMany({
    where: { shopId: shopRecord.id },
    orderBy: [{ status: "asc" }, { priorityScore: "desc" }],
  });

  return NextResponse.json({ actions });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { actionId, status, shop: shopParam } = body;

  if (!actionId || !status) {
    return NextResponse.json({ error: "actionId and status required" }, { status: 400 });
  }

  const shopDomain = shopParam
    ? normalizeShopDomain(shopParam)
    : isMockMode()
      ? "demo-store.myshopify.com"
      : null;

  if (!shopDomain) {
    return NextResponse.json({ error: "Missing shop" }, { status: 400 });
  }

  const shop = await getOrCreateShop(shopDomain);
  const action = await prisma.recommendedAction.update({
    where: { id: actionId },
    data: { status },
  });

  const eventType =
    status === "COMPLETED"
      ? "ACTION_COMPLETED"
      : status === "IGNORED"
        ? "ACTION_IGNORED"
        : "ACTION_VIEWED";

  await trackBehaviorEvent(shop.id, eventType, { actionId, actionType: action.actionType });

  return NextResponse.json({ action });
}
