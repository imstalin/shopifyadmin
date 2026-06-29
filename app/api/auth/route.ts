import { NextRequest, NextResponse } from "next/server";
import { shopify } from "@/lib/shopify";
import { getAppUrl, normalizeShopDomain } from "@/lib/utils";
import {
  createShopifyRawResponse,
  shopifyResponseToNext,
  toShopifyRawRequest,
} from "@/lib/shopify-oauth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const shop = request.nextUrl.searchParams.get("shop");

  if (!shop) {
    return NextResponse.json({ error: "Missing shop parameter" }, { status: 400 });
  }

  const normalized = normalizeShopDomain(shop);
  const host = request.nextUrl.searchParams.get("host") || "";
  const rawResponse = createShopifyRawResponse();
  const rawRequest = toShopifyRawRequest(request);

  try {
    await shopify.auth.begin({
      shop: normalized,
      callbackPath: "/api/auth/callback",
      isOnline: false,
      rawRequest,
      rawResponse,
    });
  } catch (error) {
    console.error("OAuth begin error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "OAuth failed to start" },
      { status: 500 }
    );
  }

  const response = shopifyResponseToNext(rawResponse);

  if (host) {
    response.cookies.set("shopify_host", host, {
      httpOnly: true,
      path: "/",
      secure: true,
      sameSite: "none",
    });
  }

  return response;
}
