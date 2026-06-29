import { NextRequest, NextResponse } from "next/server";
import { resolveSession } from "@/lib/shopify";
import { isMockMode, normalizeShopDomain } from "@/lib/utils";
import { requestBillingPlan } from "@/services/billing";
import { parseBillingError } from "@/lib/billing-errors";
import type { PlanId } from "@/types";

export const dynamic = "force-dynamic";

const VALID_PLANS: PlanId[] = ["starter", "growth", "pro"];

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { planId, shop: shopParam, host } = body;

  if (!planId || !VALID_PLANS.includes(planId)) {
    return NextResponse.json({ error: "Valid planId required (starter, growth, pro)" }, { status: 400 });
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

  try {
    const result = await requestBillingPlan(session, shopDomain, planId as PlanId, host);
    return NextResponse.json(result);
  } catch (error) {
    const parsed = parseBillingError(error);
    console.error("Billing subscribe error:", parsed.message, parsed.errorData);

    const status = parsed.code === "BILLING_PUBLIC_DISTRIBUTION_REQUIRED" ? 403 : 500;

    return NextResponse.json(
      {
        error: parsed.userMessage,
        code: parsed.code,
        details: parsed.message,
      },
      { status }
    );
  }
}
