import { BillingInterval, type BillingConfig } from "@shopify/shopify-api";
import type { PricingPlan } from "@/types";

/** Internal plan IDs stored in the database */
export type PlanId = "free" | "starter" | "growth" | "pro";

/** Shopify Billing API plan keys — must match `billing` config in lib/shopify.ts */
export const BILLING_PLAN_KEYS = {
  starter: "Starter",
  growth: "Growth",
  pro: "Pro",
} as const;

export type BillingPlanKey = (typeof BILLING_PLAN_KEYS)[keyof typeof BILLING_PLAN_KEYS];

export const PAID_PLAN_KEYS: BillingPlanKey[] = [
  BILLING_PLAN_KEYS.starter,
  BILLING_PLAN_KEYS.growth,
  BILLING_PLAN_KEYS.pro,
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    features: [
      "10 AI actions per day",
      "Store health score",
      "Top 3 action recommendations",
      "Basic chat",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    price: "$19/mo",
    features: [
      "100 AI actions per day",
      "Product issue detection",
      "AI SEO & tag generation",
      "Email support",
    ],
    highlighted: true,
  },
  {
    id: "growth",
    name: "Growth",
    price: "$49/mo",
    features: [
      "Unlimited AI actions",
      "Behavior-driven prioritization",
      "Bulk product fixes",
      "Priority support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$99/mo",
    features: [
      "Everything in Growth",
      "Multi-store support",
      "Custom AI prompts",
      "Dedicated onboarding",
    ],
  },
];

/** Shopify recurring charge config (keys = BILLING_PLAN_KEYS values) */
export const SHOPIFY_BILLING_CONFIG: BillingConfig = {
  [BILLING_PLAN_KEYS.starter]: {
    amount: 19,
    currencyCode: "USD",
    interval: BillingInterval.Every30Days,
    trialDays: 7,
  },
  [BILLING_PLAN_KEYS.growth]: {
    amount: 49,
    currencyCode: "USD",
    interval: BillingInterval.Every30Days,
    trialDays: 7,
  },
  [BILLING_PLAN_KEYS.pro]: {
    amount: 99,
    currencyCode: "USD",
    interval: BillingInterval.Every30Days,
    trialDays: 14,
  },
};

export const PLAN_AI_DAILY_LIMIT: Record<PlanId, number | null> = {
  free: 10,
  starter: 100,
  growth: null,
  pro: null,
};

export function planIdFromBillingKey(name: string): PlanId {
  const normalized = name.toLowerCase();
  if (normalized === "starter") return "starter";
  if (normalized === "growth") return "growth";
  if (normalized === "pro") return "pro";
  return "free";
}

export function billingKeyFromPlanId(planId: PlanId): BillingPlanKey | null {
  if (planId === "starter") return BILLING_PLAN_KEYS.starter;
  if (planId === "growth") return BILLING_PLAN_KEYS.growth;
  if (planId === "pro") return BILLING_PLAN_KEYS.pro;
  return null;
}

export function getPlanById(planId: string): PricingPlan | undefined {
  return PRICING_PLANS.find((p) => p.id === planId);
}
