import { NextRequest, NextResponse } from "next/server";
import { shopify, saveShopSession } from "@/lib/shopify";
import { getAppUrl } from "@/lib/utils";
import { toShopifyRawRequest, createShopifyRawResponse } from "@/lib/shopify-oauth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const rawRequest = toShopifyRawRequest(request);
    const rawResponse = createShopifyRawResponse();

    const { session } = await shopify.auth.callback({
      rawRequest,
      rawResponse,
    });

    await saveShopSession(session.shop, session.accessToken!, session.scope || "");

    const host = request.cookies.get("shopify_host")?.value || "";
    const params = new URLSearchParams({ shop: session.shop });
    if (host) params.set("host", host);

    return NextResponse.redirect(`${getAppUrl()}/dashboard?${params.toString()}`);
  } catch (error) {
    console.error("Auth callback error:", error);
    const shop = request.nextUrl.searchParams.get("shop");
    const params = new URLSearchParams({ error: "auth_failed" });
    if (shop) params.set("shop", shop);
    return NextResponse.redirect(`${getAppUrl()}/?${params.toString()}`);
  }
}
