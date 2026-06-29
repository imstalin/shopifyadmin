import type { Session } from "@shopify/shopify-api";
import { shopify, getOrCreateShop } from "@/lib/shopify";
import { prisma } from "@/lib/prisma";
import {
  billingKeyFromPlanId,
  planIdFromBillingKey,
  getPlanById,
  PAID_PLAN_KEYS,
  type PlanId,
} from "@/lib/billing-plans";
import { getAppUrl, isBillingDevFallback, isBillingTestMode, isMockMode } from "@/lib/utils";
import { isPublicDistributionBillingError, parseBillingError } from "@/lib/billing-errors";
import type { BillingStatusResponse } from "@/types";

function buildBillingReturnUrl(shopDomain: string, host?: string | null): string {
  const params = new URLSearchParams({ shop: shopDomain });
  if (host) params.set("host", host);
  return `${getAppUrl()}/api/billing/callback?${params.toString()}`;
}

async function persistBillingState(
  shopId: string,
  planId: PlanId,
  subscriptionId: string | null,
  billingStatus: string
) {
  return prisma.shop.update({
    where: { id: shopId },
    data: {
      billingPlan: planId,
      subscriptionId,
      billingStatus,
    },
  });
}

export async function getBillingStatus(
  session: Session,
  shopDomain: string
): Promise<BillingStatusResponse> {
  const shop = await getOrCreateShop(shopDomain);

  if (isMockMode()) {
    const plan = getPlanById(shop.billingPlan) || getPlanById("free")!;
    return {
      planId: shop.billingPlan as PlanId,
      planName: plan.name,
      hasActivePayment: shop.billingPlan !== "free",
      billingStatus: shop.billingStatus,
      subscriptionId: shop.subscriptionId,
      isTest: true,
      mock: true,
      aiActionsPerDay: shop.billingPlan === "free" ? 10 : shop.billingPlan === "starter" ? 100 : null,
    };
  }

  const billingCheck = await shopify.billing.check({
    session,
    plans: PAID_PLAN_KEYS,
    isTest: isBillingTestMode(),
    returnObject: true,
  });

  const activeSubscription = billingCheck.appSubscriptions[0];
  const planId: PlanId = activeSubscription
    ? planIdFromBillingKey(activeSubscription.name)
    : "free";

  await persistBillingState(
    shop.id,
    planId,
    activeSubscription?.id ?? null,
    activeSubscription ? "active" : "none"
  );

  const plan = getPlanById(planId) || getPlanById("free")!;

  return {
    planId,
    planName: plan.name,
    hasActivePayment: billingCheck.hasActivePayment,
    billingStatus: activeSubscription ? "active" : "none",
    subscriptionId: activeSubscription?.id ?? null,
    isTest: isBillingTestMode(),
    mock: false,
    aiActionsPerDay:
      planId === "free" ? 10 : planId === "starter" ? 100 : null,
    currentPeriodEnd: activeSubscription?.currentPeriodEnd ?? null,
  };
}

export async function requestBillingPlan(
  session: Session,
  shopDomain: string,
  planId: PlanId,
  host?: string | null
): Promise<{ confirmationUrl?: string; planId: PlanId; mock?: boolean; devFallback?: boolean }> {
  if (planId === "free") {
    throw new Error("Use cancelSubscription to downgrade to Free");
  }

  const billingPlanKey = billingKeyFromPlanId(planId);
  if (!billingPlanKey) {
    throw new Error(`Invalid plan: ${planId}`);
  }

  const shop = await getOrCreateShop(shopDomain);

  if (isMockMode()) {
    await persistBillingState(shop.id, planId, `mock_sub_${planId}`, "active");
    return { planId, mock: true };
  }

  const returnUrl = buildBillingReturnUrl(shopDomain, host);

  try {
    const confirmationUrl = await shopify.billing.request({
      session,
      plan: billingPlanKey,
      isTest: isBillingTestMode(),
      returnUrl,
    });

    await persistBillingState(shop.id, planId, null, "pending");

    return { confirmationUrl, planId };
  } catch (error) {
    if (isPublicDistributionBillingError(error) && isBillingDevFallback()) {
      await persistBillingState(shop.id, planId, `dev_sub_${planId}`, "active");
      return { planId, devFallback: true };
    }
    throw error;
  }
}

export async function confirmBillingAfterReturn(
  session: Session,
  shopDomain: string
): Promise<BillingStatusResponse> {
  return getBillingStatus(session, shopDomain);
}

export async function cancelSubscription(
  session: Session,
  shopDomain: string
): Promise<BillingStatusResponse> {
  const shop = await getOrCreateShop(shopDomain);

  if (isMockMode()) {
    await persistBillingState(shop.id, "free", null, "none");
    return getBillingStatus(session, shopDomain);
  }

  if (shop.subscriptionId) {
    await shopify.billing.cancel({
      session,
      subscriptionId: shop.subscriptionId,
    });
  }

  await persistBillingState(shop.id, "free", null, "cancelled");
  return getBillingStatus(session, shopDomain);
}
