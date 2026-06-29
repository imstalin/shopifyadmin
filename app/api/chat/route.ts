import { NextRequest, NextResponse } from "next/server";
import { resolveSession, getOrCreateShop } from "@/lib/shopify";
import { isMockMode, normalizeShopDomain } from "@/lib/utils";
import { handleChatMessage } from "@/services/chat/handler";
import { logAIInteraction, trackBehaviorEvent } from "@/services/behavior/tracker";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { message, shop: shopParam } = body;

  if (!message) {
    return NextResponse.json({ error: "Message required" }, { status: 400 });
  }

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

  const shop = await getOrCreateShop(shopDomain);
  const { intent, reply } = await handleChatMessage(session, message);

  await logAIInteraction(shop.id, "user", message, intent);
  await logAIInteraction(shop.id, "assistant", reply, intent, reply);
  await trackBehaviorEvent(shop.id, "CHAT_ASKED", { message, intent });

  return NextResponse.json({ intent, reply });
}
