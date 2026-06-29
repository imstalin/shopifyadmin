import type { Session } from "@shopify/shopify-api";
import { classifyIntent, answerGeneralQuestion } from "@/services/ai/copilot";
import { fetchProducts } from "@/services/shopify/products";
import { detectProductIssues } from "@/services/issues/detector";
import { ISSUE_LABELS } from "@/lib/utils";
import type { ShopifyProduct } from "@/types";

function formatProductList(products: ShopifyProduct[], limit = 5): string {
  return products
    .slice(0, limit)
    .map((p) => `• **${p.title}** (${p.totalInventory} in stock)`)
    .join("\n");
}

export async function handleChatMessage(
  session: Session,
  message: string
): Promise<{ intent: string; reply: string }> {
  const intent = await classifyIntent(message);
  const products = await fetchProducts(session);
  const issues = detectProductIssues(products);

  switch (intent) {
    case "products_need_attention": {
      const affected = [...new Set(issues.map((i) => i.shopifyId))]
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean) as ShopifyProduct[];
      return {
        intent,
        reply:
          affected.length === 0
            ? "Great news — no urgent product issues detected right now."
            : `**${affected.length} products need attention:**\n\n${formatProductList(affected)}\n\nHead to **Action Center** to fix the top 3 priorities in under 10 minutes.`,
      };
    }

    case "low_inventory": {
      const low = products.filter((p) => p.totalInventory <= 5);
      return {
        intent,
        reply:
          low.length === 0
            ? "All products have healthy inventory levels."
            : `**${low.length} products are low on stock:**\n\n${formatProductList(low)}\n\nRestocking these prevents missed sales — especially items with only 1-3 units left.`,
      };
    }

    case "missing_seo": {
      const missing = products.filter(
        (p) => !p.seo.title?.trim() || !p.seo.description?.trim()
      );
      return {
        intent,
        reply:
          missing.length === 0
            ? "Your products have SEO titles and descriptions filled in."
            : `**${missing.length} products have SEO gaps:**\n\n${missing
                .slice(0, 5)
                .map((p) => {
                  const gaps = [];
                  if (!p.seo.title?.trim()) gaps.push("title");
                  if (!p.seo.description?.trim()) gaps.push("description");
                  return `• **${p.title}** — missing ${gaps.join(" & ")}`;
                })
                .join("\n")}\n\nUse **AI Product Fixes** to generate and preview SEO copy before publishing.`,
      };
    }

    case "generate_description": {
      const weak = products.filter(
        (p) => !p.descriptionHtml.replace(/<[^>]+>/g, "").trim()
      );
      return {
        intent,
        reply:
          weak.length === 0
            ? "Your products have descriptions. Open any product in **Product Issues** to improve copy with AI."
            : `**${weak.length} products have empty descriptions.** Open Product Issues, pick a product, and use "Improve description" to preview AI-generated copy.`,
      };
    }

    case "suggest_tags": {
      const untagged = products.filter((p) => p.tags.length < 2);
      return {
        intent,
        reply:
          untagged.length === 0
            ? "Your products have good tag coverage."
            : `**${untagged.length} products need better tags:**\n\n${formatProductList(untagged)}\n\nUse AI tag suggestions — preview first, then apply.`,
      };
    }

    case "store_summary": {
      const issueCounts = issues.reduce(
        (acc, i) => {
          acc[i.issueType] = (acc[i.issueType] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      );
      const topTypes = Object.entries(issueCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([type, count]) => `${ISSUE_LABELS[type] || type}: ${count}`)
        .join("\n• ");

      return {
        intent,
        reply: `**Today's store snapshot**\n\n• ${products.length} products tracked\n• ${issues.length} issues found\n• Top issues:\n• ${topTypes || "None — looking good!"}\n\n**Your mission:** Complete today's top 3 actions to improve your Store Health Score.`,
      };
    }

    default: {
      const context = JSON.stringify({
        productCount: products.length,
        issueCount: issues.length,
        topIssues: issues.slice(0, 3),
      });
      const reply = await answerGeneralQuestion(message, context);
      return { intent: "general", reply };
    }
  }
}
