import type { ShopifyProduct, ProductIssueRecord, IssueType } from "@/types";

const LOW_INVENTORY_THRESHOLD = 5;
const WEAK_TITLE_MAX_LENGTH = 15;
const MIN_TAGS = 2;

function isWeakTitle(title: string): boolean {
  const words = title.trim().split(/\s+/);
  return title.length < WEAK_TITLE_MAX_LENGTH || words.length < 2;
}

export function detectProductIssues(products: ShopifyProduct[]): ProductIssueRecord[] {
  const issues: ProductIssueRecord[] = [];

  for (const product of products) {
    if (!product.featuredImage) {
      issues.push({
        shopifyId: product.id,
        productTitle: product.title,
        issueType: "MISSING_IMAGE",
        severity: 4,
        details: "Products without images convert 30% less on average.",
      });
    }

    if (!product.seo.title?.trim()) {
      issues.push({
        shopifyId: product.id,
        productTitle: product.title,
        issueType: "MISSING_SEO_TITLE",
        severity: 3,
        details: "Missing SEO title reduces search discoverability.",
      });
    }

    if (!product.seo.description?.trim()) {
      issues.push({
        shopifyId: product.id,
        productTitle: product.title,
        issueType: "MISSING_SEO_DESCRIPTION",
        severity: 3,
        details: "Missing meta description hurts click-through from search.",
      });
    }

    if (product.totalInventory <= LOW_INVENTORY_THRESHOLD) {
      issues.push({
        shopifyId: product.id,
        productTitle: product.title,
        issueType: "LOW_INVENTORY",
        severity: product.totalInventory === 0 ? 5 : 4,
        details: `${product.totalInventory} units left — risk of missed sales.`,
      });
    }

    if (product.status === "DRAFT") {
      issues.push({
        shopifyId: product.id,
        productTitle: product.title,
        issueType: "DRAFT_PRODUCT",
        severity: 4,
        details: "Draft products are invisible to customers.",
      });
    }

    if (isWeakTitle(product.title)) {
      issues.push({
        shopifyId: product.id,
        productTitle: product.title,
        issueType: "WEAK_TITLE",
        severity: 2,
        details: "Short or vague titles reduce conversion and search ranking.",
      });
    }

    if (product.tags.length < MIN_TAGS) {
      issues.push({
        shopifyId: product.id,
        productTitle: product.title,
        issueType: "MISSING_TAGS",
        severity: 2,
        details: "Tags improve collection filtering and internal search.",
      });
    }
  }

  return issues;
}

export function groupIssuesByProduct(issues: ProductIssueRecord[]) {
  const map = new Map<string, ProductIssueRecord[]>();
  for (const issue of issues) {
    const existing = map.get(issue.shopifyId) || [];
    existing.push(issue);
    map.set(issue.shopifyId, existing);
  }
  return map;
}

export function getIssueCounts(issues: ProductIssueRecord[]): Record<IssueType, number> {
  const counts: Record<string, number> = {};
  for (const issue of issues) {
    counts[issue.issueType] = (counts[issue.issueType] || 0) + 1;
  }
  return counts as Record<IssueType, number>;
}
