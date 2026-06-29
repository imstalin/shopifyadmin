import type { Session } from "@shopify/shopify-api";
import { shopify } from "@/lib/shopify";
import { isMockMode } from "@/lib/utils";
import { MOCK_PRODUCTS } from "@/lib/mock-data";
import type { ShopifyProduct } from "@/types";

const PRODUCTS_QUERY = `#graphql
  query GetProducts($first: Int!) {
    products(first: $first) {
      edges {
        node {
          id
          title
          handle
          status
          descriptionHtml
          tags
          seo {
            title
            description
          }
          featuredMedia {
            preview {
              image {
                url
              }
            }
          }
          totalInventory
          variants(first: 5) {
            edges {
              node {
                id
                inventoryQuantity
                price
              }
            }
          }
        }
      }
    }
  }
`;

function extractFeaturedImageUrl(node: Record<string, unknown>): string | null {
  const featuredMedia = node.featuredMedia as {
    preview?: { image?: { url?: string } };
  } | null;
  return featuredMedia?.preview?.image?.url ?? null;
}

function mapProduct(node: Record<string, unknown>): ShopifyProduct {
  const variants = (node.variants as { edges: Array<{ node: Record<string, unknown> }> })
    ?.edges?.map((e) => ({
      id: e.node.id as string,
      inventoryQuantity: (e.node.inventoryQuantity as number) ?? 0,
      price: e.node.price as string,
    })) ?? [];

  const seo = node.seo as { title?: string; description?: string } | null;
  const imageUrl = extractFeaturedImageUrl(node);

  return {
    id: node.id as string,
    title: node.title as string,
    handle: node.handle as string,
    status: node.status as ShopifyProduct["status"],
    descriptionHtml: (node.descriptionHtml as string) || "",
    tags: (node.tags as string[]) || [],
    seo: {
      title: seo?.title ?? null,
      description: seo?.description ?? null,
    },
    featuredImage: imageUrl ? { url: imageUrl } : null,
    totalInventory: (node.totalInventory as number) ?? 0,
    variants,
  };
}

export class ShopifyScopeError extends Error {
  code = "SCOPE_ERROR" as const;

  constructor(message: string) {
    super(message);
    this.name = "ShopifyScopeError";
  }
}

function isAccessDeniedError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return /access denied/i.test(message);
}

export async function fetchProducts(session: Session): Promise<ShopifyProduct[]> {
  if (isMockMode()) {
    return MOCK_PRODUCTS;
  }

  const client = new shopify.clients.Graphql({ session });

  try {
    const response = await client.request(PRODUCTS_QUERY, {
      variables: { first: 50 },
    });

    const edges = (response.data as { products: { edges: Array<{ node: Record<string, unknown> }> } })
      ?.products?.edges ?? [];

    return edges.map((e) => mapProduct(e.node));
  } catch (error) {
    if (isAccessDeniedError(error)) {
      throw new ShopifyScopeError(
        "Missing read_products scope. Enable product scopes in Partner Dashboard, then reinstall the app."
      );
    }
    throw error;
  }
}

const UPDATE_PRODUCT_MUTATION = `#graphql
  mutation UpdateProduct($input: ProductInput!) {
    productUpdate(input: $input) {
      product {
        id
        title
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export interface ProductUpdateInput {
  id: string;
  title?: string;
  descriptionHtml?: string;
  tags?: string[];
  seo?: { title?: string; description?: string };
  status?: "ACTIVE" | "DRAFT" | "ARCHIVED";
}

export async function updateProduct(
  session: Session,
  input: ProductUpdateInput
): Promise<{ success: boolean; error?: string }> {
  if (isMockMode()) {
    return { success: true };
  }

  const client = new shopify.clients.Graphql({ session });
  const response = await client.request(UPDATE_PRODUCT_MUTATION, {
    variables: { input },
  });

  const result = response.data as {
    productUpdate: {
      userErrors: Array<{ message: string }>;
    };
  };

  const errors = result?.productUpdate?.userErrors;
  if (errors?.length) {
    return { success: false, error: errors[0].message };
  }

  return { success: true };
}

export async function fetchOrderSummary(session: Session) {
  if (isMockMode()) {
    const { MOCK_ORDERS } = await import("@/lib/mock-data");
    return MOCK_ORDERS;
  }

  const client = new shopify.clients.Graphql({ session });

  try {
    const response = await client.request(`#graphql
      query {
        orders(first: 50, sortKey: CREATED_AT, reverse: true) {
          edges {
            node {
              id
              totalPriceSet { shopMoney { amount } }
              displayFinancialStatus
              createdAt
            }
          }
        }
      }
    `);

    const orders =
      (response.data as { orders: { edges: Array<{ node: Record<string, unknown> }> } })?.orders
        ?.edges ?? [];

    const today = new Date().toISOString().slice(0, 10);
    let todayOrders = 0;
    let todayRevenue = 0;
    let pendingOrders = 0;

    for (const { node } of orders) {
      const createdAt = (node.createdAt as string)?.slice(0, 10);
      const amount = parseFloat(
        ((node.totalPriceSet as { shopMoney: { amount: string } })?.shopMoney?.amount) || "0"
      );
      const status = node.displayFinancialStatus as string;

      if (createdAt === today) {
        todayOrders++;
        todayRevenue += amount;
      }
      if (status === "PENDING" || status === "AUTHORIZED") {
        pendingOrders++;
      }
    }

    return { todayOrders, todayRevenue, pendingOrders };
  } catch (error) {
    if (isAccessDeniedError(error)) {
      return { todayOrders: 0, todayRevenue: 0, pendingOrders: 0 };
    }
    throw error;
  }
}
