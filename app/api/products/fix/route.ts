import { NextRequest, NextResponse } from "next/server";
import { resolveSession, getOrCreateShop } from "@/lib/shopify";
import { isMockMode, normalizeShopDomain } from "@/lib/utils";
import { fetchProducts, updateProduct, ProductUpdateInput } from "@/services/shopify/products";
import {
  generateProductSEO,
  suggestTags,
  improveProductTitle,
  improveProductDescription,
} from "@/services/ai/copilot";
import { trackBehaviorEvent } from "@/services/behavior/tracker";
import type { AIProductFix } from "@/types";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { shop: shopParam, productId, fixType, preview = true, approved = false, value } = body;

  if (!productId || !fixType) {
    return NextResponse.json({ error: "productId and fixType required" }, { status: 400 });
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

  const products = await fetchProducts(session);
  const product = products.find((p) => p.id === productId);

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  let fix: AIProductFix;

  switch (fixType) {
    case "seoTitle":
      fix = {
        field: "seoTitle",
        current: product.seo.title || "",
        suggested: value || (await generateProductSEO(product, "title")),
      };
      break;
    case "seoDescription":
      fix = {
        field: "seoDescription",
        current: product.seo.description || "",
        suggested: value || (await generateProductSEO(product, "description")),
      };
      break;
    case "title":
      fix = {
        field: "title",
        current: product.title,
        suggested: value || (await improveProductTitle(product)),
      };
      break;
    case "tags": {
      const tags = value ? (Array.isArray(value) ? value : value.split(",")) : await suggestTags(product);
      fix = {
        field: "tags",
        current: product.tags.join(", "),
        suggested: Array.isArray(tags) ? tags.join(", ") : tags,
      };
      break;
    }
    case "description":
      fix = {
        field: "description",
        current: product.descriptionHtml.replace(/<[^>]+>/g, ""),
        suggested: value || (await improveProductDescription(product)),
      };
      break;
    default:
      return NextResponse.json({ error: "Invalid fixType" }, { status: 400 });
  }

  if (preview && !approved) {
    return NextResponse.json({ preview: true, fix });
  }

  const updateInput: ProductUpdateInput = { id: productId };

  switch (fix.field) {
    case "seoTitle":
      updateInput.seo = { title: fix.suggested, description: product.seo.description || undefined };
      break;
    case "seoDescription":
      updateInput.seo = { title: product.seo.title || undefined, description: fix.suggested };
      break;
    case "title":
      updateInput.title = fix.suggested;
      break;
    case "tags":
      updateInput.tags = fix.suggested.split(",").map((t: string) => t.trim()).filter(Boolean);
      break;
    case "description":
      updateInput.descriptionHtml = fix.suggested.startsWith("<")
        ? fix.suggested
        : `<p>${fix.suggested}</p>`;
      break;
  }

  const result = await updateProduct(session, updateInput);

  if (!result.success) {
    return NextResponse.json({ error: result.error || "Update failed" }, { status: 500 });
  }

  const shop = await getOrCreateShop(shopDomain);
  await trackBehaviorEvent(shop.id, "PRODUCT_UPDATED", { productId, fixType: fix.field });

  return NextResponse.json({
    success: true,
    message: `${fix.field} updated successfully for ${product.title}`,
    fix,
  });
}
