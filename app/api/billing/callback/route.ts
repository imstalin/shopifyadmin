import { NextRequest, NextResponse } from "next/server";
import { resolveSession } from "@/lib/shopify";
import { getAppUrl, normalizeShopDomain } from "@/lib/utils";
import { confirmBillingAfterReturn } from "@/services/billing";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const shop = request.nextUrl.searchParams.get("shop");
  const host = request.nextUrl.searchParams.get("host");

  if (!shop) {
    return NextResponse.redirect(`${getAppUrl()}/pricing?billing=error`);
  }

  const shopDomain = normalizeShopDomain(shop);
  const session = await resolveSession(shopDomain);

  if (!session) {
    return NextResponse.redirect(`${getAppUrl()}/pricing?shop=${shopDomain}&billing=auth_error`);
  }

  try {
    await confirmBillingAfterReturn(session, shopDomain);
    const params = new URLSearchParams({ shop: shopDomain, billing: "success" });
    if (host) params.set("host", host);
    return NextResponse.redirect(`${getAppUrl()}/pricing?${params.toString()}`);
  } catch (error) {
    console.error("Billing callback error:", error);
    const params = new URLSearchParams({ shop: shopDomain, billing: "error" });
    if (host) params.set("host", host);
    return NextResponse.redirect(`${getAppUrl()}/pricing?${params.toString()}`);
  }
}
