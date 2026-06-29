export type IssueType =
  | "MISSING_IMAGE"
  | "MISSING_SEO_TITLE"
  | "MISSING_SEO_DESCRIPTION"
  | "LOW_INVENTORY"
  | "DRAFT_PRODUCT"
  | "WEAK_TITLE"
  | "MISSING_TAGS";

export type ActionStatus = "PENDING" | "COMPLETED" | "IGNORED";

export type BehaviorEventType =
  | "ACTION_VIEWED"
  | "ACTION_COMPLETED"
  | "ACTION_IGNORED"
  | "CHAT_ASKED"
  | "PRODUCT_UPDATED";

export interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  descriptionHtml: string;
  tags: string[];
  seo: {
    title: string | null;
    description: string | null;
  };
  featuredImage: { url: string } | null;
  totalInventory: number;
  variants: Array<{
    id: string;
    inventoryQuantity: number;
    price: string;
  }>;
}

export interface ProductIssueRecord {
  shopifyId: string;
  productTitle: string;
  issueType: IssueType;
  severity: number;
  details?: string;
}

export interface RecommendedActionItem {
  id?: string;
  title: string;
  whyItMatters: string;
  estimatedImpact: string;
  timeToComplete: string;
  priorityScore: number;
  actionType: string;
  productId?: string;
  status?: ActionStatus;
  metadata?: Record<string, unknown>;
}

export interface StoreHealthBreakdown {
  productCompleteness: number;
  seoCompleteness: number;
  inventoryHealth: number;
  publishingReadiness: number;
  tagQuality: number;
}

export interface StoreHealthScore {
  current: number;
  target: number;
  breakdown: StoreHealthBreakdown;
  potentialGain: number;
}

export interface StoreSummary {
  mission: string;
  revenuePlaceholder: string;
  ordersPlaceholder: string;
  issueCount: number;
  topIssues: string[];
}

export type ChatIntent =
  | "products_need_attention"
  | "low_inventory"
  | "missing_seo"
  | "generate_description"
  | "suggest_tags"
  | "store_summary"
  | "general";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AIProductFix {
  field: "seoTitle" | "seoDescription" | "title" | "tags" | "description";
  current: string;
  suggested: string;
}

export interface DashboardData {
  health: StoreHealthScore;
  summary: StoreSummary;
  actions: RecommendedActionItem[];
  issues: ProductIssueRecord[];
  orderSummary: {
    todayOrders: number;
    todayRevenue: string;
    pendingOrders: number;
  };
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  features: string[];
  highlighted?: boolean;
}

export type PlanId = "free" | "starter" | "growth" | "pro";

export interface BillingStatusResponse {
  planId: PlanId;
  planName: string;
  hasActivePayment: boolean;
  billingStatus: string;
  subscriptionId: string | null;
  isTest: boolean;
  mock: boolean;
  aiActionsPerDay: number | null;
  currentPeriodEnd?: string | null;
}
