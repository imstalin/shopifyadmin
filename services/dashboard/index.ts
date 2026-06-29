import type { Session } from "@shopify/shopify-api";
import { prisma } from "@/lib/prisma";
import { getOrCreateShop } from "@/lib/shopify";
import { formatCurrency } from "@/lib/utils";
import { fetchProducts, fetchOrderSummary } from "@/services/shopify/products";
import { detectProductIssues } from "@/services/issues/detector";
import {
  calculateHealthScore,
  rankActions,
  getTop3PotentialGain,
} from "@/services/actions/ranker";
import { generateStoreSummary } from "@/services/ai/copilot";
import type { DashboardData, ProductIssueRecord } from "@/types";
import type { Prisma } from "@prisma/client";

export async function syncProductIssues(
  shopId: string,
  issues: ProductIssueRecord[]
): Promise<void> {
  await prisma.productIssue.deleteMany({ where: { shopId, resolved: false } });

  if (issues.length === 0) return;

  await prisma.productIssue.createMany({
    data: issues.map((issue) => ({
      shopId,
      shopifyId: issue.shopifyId,
      productTitle: issue.productTitle,
      issueType: issue.issueType,
      severity: issue.severity,
      details: issue.details,
    })),
  });
}

export async function syncRecommendedActions(
  shopId: string,
  actions: ReturnType<typeof rankActions>
): Promise<void> {
  await prisma.recommendedAction.deleteMany({
    where: { shopId, status: "PENDING" },
  });

  for (const action of actions) {
    await prisma.recommendedAction.create({
      data: {
        shopId,
        title: action.title,
        whyItMatters: action.whyItMatters,
        estimatedImpact: action.estimatedImpact,
        timeToComplete: action.timeToComplete,
        priorityScore: action.priorityScore,
        actionType: action.actionType,
        productId: action.productId,
        metadata: (action.metadata ?? {}) as Prisma.InputJsonValue,
      },
    });
  }
}

export async function getDashboardData(
  session: Session,
  shopDomain: string
): Promise<DashboardData> {
  const shop = await getOrCreateShop(shopDomain);
  const products = await fetchProducts(session);
  const issues = detectProductIssues(products);
  const health = calculateHealthScore(products, issues);
  const actions = rankActions(issues);
  const orders = await fetchOrderSummary(session);

  health.potentialGain = getTop3PotentialGain(actions);

  await syncProductIssues(shop.id, issues);
  await syncRecommendedActions(shop.id, actions);
  await prisma.shop.update({
    where: { id: shop.id },
    data: { healthScore: health.current, targetScore: health.target },
  });

  const dbActions = await prisma.recommendedAction.findMany({
    where: { shopId: shop.id, status: "PENDING" },
    orderBy: { priorityScore: "desc" },
    take: 3,
  });

  const summary = await generateStoreSummary({
    healthScore: health.current,
    issueCount: issues.length,
    topIssues: issues.slice(0, 5).map((i) => i.details || i.issueType),
    todayOrders: orders.todayOrders,
    todayRevenue: orders.todayRevenue,
  });

  return {
    health,
    summary,
    actions: dbActions.map((a) => ({
      id: a.id,
      title: a.title,
      whyItMatters: a.whyItMatters,
      estimatedImpact: a.estimatedImpact,
      timeToComplete: a.timeToComplete,
      priorityScore: a.priorityScore,
      actionType: a.actionType,
      productId: a.productId || undefined,
      status: a.status,
      metadata: (a.metadata as Record<string, unknown>) || {},
    })),
    issues,
    orderSummary: {
      todayOrders: orders.todayOrders,
      todayRevenue: formatCurrency(orders.todayRevenue),
      pendingOrders: orders.pendingOrders,
    },
  };
}

export async function getProductIssuesForShop(shopId: string) {
  return prisma.productIssue.findMany({
    where: { shopId, resolved: false },
    orderBy: { severity: "desc" },
  });
}

export async function getActionsForShop(shopId: string) {
  return prisma.recommendedAction.findMany({
    where: { shopId },
    orderBy: [{ status: "asc" }, { priorityScore: "desc" }],
  });
}
