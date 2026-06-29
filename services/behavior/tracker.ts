import { prisma } from "@/lib/prisma";
import type { BehaviorEventType } from "@/types";
import type { Prisma } from "@prisma/client";

export async function trackBehaviorEvent(
  shopId: string,
  eventType: BehaviorEventType,
  payload?: Record<string, unknown>
) {
  return prisma.merchantBehaviorEvent.create({
    data: {
      shopId,
      eventType,
      payload: (payload ?? {}) as Prisma.InputJsonValue,
    },
  });
}

export async function getRecentBehaviorEvents(shopId: string, limit = 50) {
  return prisma.merchantBehaviorEvent.findMany({
    where: { shopId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getBehaviorSummary(shopId: string) {
  const events = await prisma.merchantBehaviorEvent.findMany({
    where: { shopId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return {
    actionsCompleted: events.filter((e) => e.eventType === "ACTION_COMPLETED").length,
    actionsIgnored: events.filter((e) => e.eventType === "ACTION_IGNORED").length,
    chatQuestions: events.filter((e) => e.eventType === "CHAT_ASKED").length,
    productsUpdated: events.filter((e) => e.eventType === "PRODUCT_UPDATED").length,
    recentEventTypes: events.slice(0, 10).map((e) => e.eventType),
  };
}

export async function logAIInteraction(
  shopId: string,
  role: string,
  message: string,
  intent?: string,
  response?: string,
  metadata?: Record<string, unknown>
) {
  return prisma.aIInteraction.create({
    data: { shopId, role, message, intent, response, metadata: (metadata ?? {}) as Prisma.InputJsonValue },
  });
}
