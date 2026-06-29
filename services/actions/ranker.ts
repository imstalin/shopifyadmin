import type {
  ProductIssueRecord,
  RecommendedActionItem,
  StoreHealthBreakdown,
  StoreHealthScore,
  ShopifyProduct,
} from "@/types";

const IMPACT_MAP: Record<string, number> = {
  MISSING_IMAGE: 8,
  MISSING_SEO_TITLE: 7,
  MISSING_SEO_DESCRIPTION: 6,
  LOW_INVENTORY: 9,
  DRAFT_PRODUCT: 8,
  WEAK_TITLE: 5,
  MISSING_TAGS: 4,
};

const URGENCY_MAP: Record<string, number> = {
  MISSING_IMAGE: 6,
  MISSING_SEO_TITLE: 5,
  MISSING_SEO_DESCRIPTION: 4,
  LOW_INVENTORY: 9,
  DRAFT_PRODUCT: 7,
  WEAK_TITLE: 3,
  MISSING_TAGS: 3,
};

const EASE_MAP: Record<string, number> = {
  MISSING_IMAGE: 3,
  MISSING_SEO_TITLE: 9,
  MISSING_SEO_DESCRIPTION: 9,
  LOW_INVENTORY: 5,
  DRAFT_PRODUCT: 9,
  WEAK_TITLE: 8,
  MISSING_TAGS: 9,
};

const FRICTION_MAP: Record<string, number> = {
  MISSING_IMAGE: 6,
  MISSING_SEO_TITLE: 1,
  MISSING_SEO_DESCRIPTION: 1,
  LOW_INVENTORY: 4,
  DRAFT_PRODUCT: 2,
  WEAK_TITLE: 2,
  MISSING_TAGS: 1,
};

const ACTION_TYPE_MAP: Record<string, string> = {
  MISSING_SEO_TITLE: "fix_seo_title",
  MISSING_SEO_DESCRIPTION: "fix_seo_description",
  MISSING_TAGS: "add_tags",
  DRAFT_PRODUCT: "publish_product",
  MISSING_IMAGE: "add_image",
  WEAK_TITLE: "improve_title",
  LOW_INVENTORY: "restock",
};

const IMPACT_TEXT: Record<string, string> = {
  MISSING_IMAGE: "Up to 30% higher conversion with images",
  MISSING_SEO_TITLE: "Better search visibility",
  MISSING_SEO_DESCRIPTION: "Higher click-through from Google",
  LOW_INVENTORY: "Prevent stockout lost sales",
  DRAFT_PRODUCT: "Unlock revenue from hidden products",
  WEAK_TITLE: "Clearer titles boost conversion",
  MISSING_TAGS: "Better collection & search filtering",
};

const TIME_MAP: Record<string, string> = {
  MISSING_IMAGE: "5 min",
  MISSING_SEO_TITLE: "1 min",
  MISSING_SEO_DESCRIPTION: "1 min",
  LOW_INVENTORY: "2 min",
  DRAFT_PRODUCT: "30 sec",
  WEAK_TITLE: "1 min",
  MISSING_TAGS: "1 min",
};

const WHY_MAP: Record<string, string> = {
  MISSING_IMAGE: "Shoppers skip products they can't see. One image can recover lost conversions.",
  MISSING_SEO_TITLE: "Search engines use your SEO title first. A blank title means missed traffic.",
  MISSING_SEO_DESCRIPTION: "Your meta description is your ad in search results. Don't leave it empty.",
  LOW_INVENTORY: "Running out of stock means turning away ready-to-buy customers.",
  DRAFT_PRODUCT: "Every draft product is revenue sitting on the shelf, invisible to buyers.",
  WEAK_TITLE: "Vague titles confuse shoppers and hurt search rankings.",
  MISSING_TAGS: "Tags power collections and filters — missing tags mean missed discovery.",
};

function computePriorityScore(issueType: string): number {
  const impact = IMPACT_MAP[issueType] ?? 5;
  const urgency = URGENCY_MAP[issueType] ?? 5;
  const ease = EASE_MAP[issueType] ?? 5;
  const friction = FRICTION_MAP[issueType] ?? 3;
  return impact + urgency + ease - friction;
}

export function rankActions(
  issues: ProductIssueRecord[],
  _behaviorHistory?: string[]
): RecommendedActionItem[] {
  const seen = new Set<string>();
  const actions: RecommendedActionItem[] = [];

  const sorted = [...issues].sort((a, b) => {
    const scoreA = computePriorityScore(a.issueType);
    const scoreB = computePriorityScore(b.issueType);
    return scoreB - scoreA;
  });

  for (const issue of sorted) {
    const key = `${issue.shopifyId}-${issue.issueType}`;
    if (seen.has(key)) continue;
    seen.add(key);

    actions.push({
      title: buildActionTitle(issue),
      whyItMatters: WHY_MAP[issue.issueType] || issue.details || "Improve store performance.",
      estimatedImpact: IMPACT_TEXT[issue.issueType] || "Improved store health",
      timeToComplete: TIME_MAP[issue.issueType] || "2 min",
      priorityScore: computePriorityScore(issue.issueType),
      actionType: ACTION_TYPE_MAP[issue.issueType] || "fix_seo_title",
      productId: issue.shopifyId,
      status: "PENDING",
      metadata: { issueType: issue.issueType, productTitle: issue.productTitle },
    });
  }

  return actions.slice(0, 3);
}

function buildActionTitle(issue: ProductIssueRecord): string {
  const shortTitle =
    issue.productTitle.length > 30
      ? `${issue.productTitle.slice(0, 28)}…`
      : issue.productTitle;

  const titles: Record<string, string> = {
    MISSING_SEO_TITLE: `Add SEO title to "${shortTitle}"`,
    MISSING_SEO_DESCRIPTION: `Add SEO description to "${shortTitle}"`,
    MISSING_TAGS: `Add tags to "${shortTitle}"`,
    DRAFT_PRODUCT: `Publish "${shortTitle}"`,
    MISSING_IMAGE: `Add image to "${shortTitle}"`,
    WEAK_TITLE: `Improve title for "${shortTitle}"`,
    LOW_INVENTORY: `Restock "${shortTitle}" (${issue.details?.match(/\d+/)?.[0] || "low"} units)`,
  };

  return titles[issue.issueType] || `Fix ${issue.issueType} on "${shortTitle}"`;
}

export function calculateHealthScore(
  products: ShopifyProduct[],
  issues: ProductIssueRecord[]
): StoreHealthScore {
  const totalProducts = products.length || 1;
  const totalPossibleIssues = totalProducts * 7;
  const issueCount = issues.length;

  const productCompleteness = Math.round(
    ((products.filter((p) => p.featuredImage && p.descriptionHtml).length / totalProducts) * 100)
  );

  const seoComplete = products.filter(
    (p) => p.seo.title?.trim() && p.seo.description?.trim()
  ).length;
  const seoCompleteness = Math.round((seoComplete / totalProducts) * 100);

  const healthyInventory = products.filter((p) => p.totalInventory > 5).length;
  const inventoryHealth = Math.round((healthyInventory / totalProducts) * 100);

  const published = products.filter((p) => p.status === "ACTIVE").length;
  const publishingReadiness = Math.round((published / totalProducts) * 100);

  const tagged = products.filter((p) => p.tags.length >= 2).length;
  const tagQuality = Math.round((tagged / totalProducts) * 100);

  const breakdown: StoreHealthBreakdown = {
    productCompleteness,
    seoCompleteness,
    inventoryHealth,
    publishingReadiness,
    tagQuality,
  };

  const weights = {
    productCompleteness: 0.25,
    seoCompleteness: 0.25,
    inventoryHealth: 0.2,
    publishingReadiness: 0.15,
    tagQuality: 0.15,
  };

  const current = Math.round(
    breakdown.productCompleteness * weights.productCompleteness +
      breakdown.seoCompleteness * weights.seoCompleteness +
      breakdown.inventoryHealth * weights.inventoryHealth +
      breakdown.publishingReadiness * weights.publishingReadiness +
      breakdown.tagQuality * weights.tagQuality
  );

  const target = 85;
  const potentialGain = Math.min(
    target - current,
    Math.ceil((issueCount / totalPossibleIssues) * 15)
  );

  return { current, target, breakdown, potentialGain: Math.max(potentialGain, 3) };
}

export function getTop3PotentialGain(actions: RecommendedActionItem[]): number {
  return Math.min(actions.length * 4, 12);
}
