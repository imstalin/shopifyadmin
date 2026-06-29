import OpenAI from "openai";
import type {
  ChatIntent,
  RecommendedActionItem,
  ShopifyProduct,
  StoreSummary,
} from "@/types";
import { isMockMode } from "@/lib/utils";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

async function chatCompletion(
  system: string,
  user: string,
  json = false
): Promise<string> {
  if (!openai || isMockMode()) {
    return "";
  }

  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    response_format: json ? { type: "json_object" } : undefined,
    temperature: 0.4,
  });

  return response.choices[0]?.message?.content || "";
}

export async function classifyIntent(message: string): Promise<ChatIntent> {
  const lower = message.toLowerCase();

  if (/attention|fix|problem|issue/.test(lower)) return "products_need_attention";
  if (/low inventory|stock|restock|running out/.test(lower)) return "low_inventory";
  if (/missing seo|seo title|seo description|meta/.test(lower)) return "missing_seo";
  if (/description|copy|write.*product/.test(lower)) return "generate_description";
  if (/tag|label|categor/.test(lower)) return "suggest_tags";
  if (/summar|today|overview|how.*store/.test(lower)) return "store_summary";

  if (openai && !isMockMode()) {
    const result = await chatCompletion(
      `Classify merchant intent into one of: products_need_attention, low_inventory, missing_seo, generate_description, suggest_tags, store_summary, general. Return JSON: {"intent": "..."}`,
      message,
      true
    );
    try {
      const parsed = JSON.parse(result);
      return (parsed.intent as ChatIntent) || "general";
    } catch {
      return "general";
    }
  }

  return "general";
}

export async function generateStoreSummary(
  data: {
    healthScore: number;
    issueCount: number;
    topIssues: string[];
    todayOrders: number;
    todayRevenue: number;
  }
): Promise<StoreSummary> {
  const missionTemplates = [
    `Fix your top ${Math.min(data.issueCount, 3)} product issues to protect discoverability.`,
    `Complete 3 quick fixes to push your health score toward 85.`,
    `You have ${data.issueCount} product gaps — tackle the highest-impact ones first.`,
  ];

  const mission = missionTemplates[0];

  if (openai && !isMockMode()) {
    const result = await chatCompletion(
      "You are a Shopify store advisor. Return JSON with keys: mission (one sentence), topIssues (array of 3 strings). Be concise and action-oriented.",
      JSON.stringify(data),
      true
    );
    try {
      const parsed = JSON.parse(result);
      return {
        mission: parsed.mission || mission,
        revenuePlaceholder: `$${data.todayRevenue.toLocaleString()} today`,
        ordersPlaceholder: `${data.todayOrders} orders today`,
        issueCount: data.issueCount,
        topIssues: parsed.topIssues || data.topIssues.slice(0, 3),
      };
    } catch {
      // fall through
    }
  }

  return {
    mission,
    revenuePlaceholder: `$${data.todayRevenue.toLocaleString()} today`,
    ordersPlaceholder: `${data.todayOrders} orders today`,
    issueCount: data.issueCount,
    topIssues: data.topIssues.slice(0, 3),
  };
}

export async function generateProductSEO(
  product: ShopifyProduct,
  field: "title" | "description"
): Promise<string> {
  if (openai && !isMockMode()) {
    const result = await chatCompletion(
      `Generate a compelling SEO ${field} for a Shopify product. Max ${field === "title" ? 60 : 155} chars. Return JSON: {"value": "..."}`,
      JSON.stringify({
        title: product.title,
        description: product.descriptionHtml.replace(/<[^>]+>/g, ""),
        tags: product.tags,
      }),
      true
    );
    try {
      return JSON.parse(result).value || fallbackSEO(product, field);
    } catch {
      return fallbackSEO(product, field);
    }
  }
  return fallbackSEO(product, field);
}

function fallbackSEO(product: ShopifyProduct, field: "title" | "description"): string {
  if (field === "title") {
    return `${product.title} | Shop Now — Free Shipping`;
  }
  const plain = product.descriptionHtml.replace(/<[^>]+>/g, "").slice(0, 120);
  return plain
    ? `${plain} Shop ${product.title} today with fast delivery.`
    : `Discover ${product.title}. Premium quality, great value. Order now.`;
}

export async function suggestTags(product: ShopifyProduct): Promise<string[]> {
  if (openai && !isMockMode()) {
    const result = await chatCompletion(
      'Suggest 5 Shopify product tags. Return JSON: {"tags": ["tag1", ...]}',
      JSON.stringify({ title: product.title, existingTags: product.tags }),
      true
    );
    try {
      return JSON.parse(result).tags || fallbackTags(product);
    } catch {
      return fallbackTags(product);
    }
  }
  return fallbackTags(product);
}

function fallbackTags(product: ShopifyProduct): string[] {
  const words = product.title
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3);
  const base = Array.from(new Set([...product.tags, ...words.slice(0, 3), "bestseller", "new"]));
  return base.slice(0, 5);
}

export async function improveProductTitle(product: ShopifyProduct): Promise<string> {
  if (openai && !isMockMode()) {
    const result = await chatCompletion(
      'Improve this product title for clarity and conversion. Return JSON: {"title": "..."}',
      product.title,
      true
    );
    try {
      return JSON.parse(result).title || `${product.title} — Premium Quality`;
    } catch {
      return `${product.title} — Premium Quality`;
    }
  }
  if (product.title.length < 15) {
    return `${product.title} — Premium Collection Item`;
  }
  return product.title;
}

export async function improveProductDescription(product: ShopifyProduct): Promise<string> {
  const plain = product.descriptionHtml.replace(/<[^>]+>/g, "").trim();
  if (openai && !isMockMode()) {
    const result = await chatCompletion(
      "Write a concise, conversion-focused product description (2-3 sentences). Return JSON: {\"description\": \"...\"}",
      JSON.stringify({ title: product.title, current: plain, tags: product.tags }),
      true
    );
    try {
      return JSON.parse(result).description || fallbackDescription(product);
    } catch {
      return fallbackDescription(product);
    }
  }
  return fallbackDescription(product);
}

function fallbackDescription(product: ShopifyProduct): string {
  return `<p>Elevate your collection with ${product.title}. Crafted for quality and everyday use. Order today and enjoy fast shipping.</p>`;
}

export async function explainAction(action: RecommendedActionItem): Promise<string> {
  if (openai && !isMockMode()) {
    return chatCompletion(
      "Explain in 1-2 friendly sentences why this store action matters. Use loss aversion (what they might miss) without being alarmist.",
      JSON.stringify(action)
    );
  }
  return action.whyItMatters;
}

export async function rankActionsWithAI(
  actions: RecommendedActionItem[],
  behaviorHistory: string[]
): Promise<RecommendedActionItem[]> {
  if (!openai || isMockMode() || actions.length <= 3) {
    return actions.slice(0, 3);
  }

  const result = await chatCompletion(
    "Reorder these actions by merchant impact. Return JSON: {\"orderedIndices\": [0,1,2]}",
    JSON.stringify({ actions, behaviorHistory }),
    true
  );

  try {
    const { orderedIndices } = JSON.parse(result);
    return orderedIndices
      .map((i: number) => actions[i])
      .filter(Boolean)
      .slice(0, 3);
  } catch {
    return actions.slice(0, 3);
  }
}

export async function answerGeneralQuestion(
  message: string,
  context: string
): Promise<string> {
  if (openai && !isMockMode()) {
    return chatCompletion(
      "You are AI Admin Copilot, a Shopify store assistant. Be concise, business-friendly, and action-oriented. Max 3 short paragraphs.",
      `Context:\n${context}\n\nQuestion: ${message}`
    );
  }
  return "I'm running in mock mode. Connect your OpenAI API key for full AI responses. Based on your store data, focus on completing your top 3 recommended actions today.";
}
