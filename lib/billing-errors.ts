import { BillingError } from "@shopify/shopify-api";

export type BillingErrorCode =
  | "BILLING_PUBLIC_DISTRIBUTION_REQUIRED"
  | "BILLING_API_ERROR"
  | "UNKNOWN";

export interface ParsedBillingError {
  code: BillingErrorCode;
  message: string;
  userMessage: string;
  errorData?: unknown;
}

const PUBLIC_DISTRIBUTION_MESSAGE =
  "Apps without a public distribution cannot use the Billing API";

export function parseBillingError(error: unknown): ParsedBillingError {
  if (error instanceof BillingError) {
    const details = Array.isArray(error.errorData) ? error.errorData : [];
    const shopifyMessage =
      details.find((e: { message?: string }) => e?.message)?.message || error.message;

    if (shopifyMessage.includes("public distribution")) {
      return {
        code: "BILLING_PUBLIC_DISTRIBUTION_REQUIRED",
        message: shopifyMessage,
        userMessage:
          "Shopify Billing requires Public distribution on your Partner app. Switch to Public distribution in Partner Dashboard (you can stay unlisted), or enable BILLING_DEV_FALLBACK=true for local plan testing.",
        errorData: error.errorData,
      };
    }

    return {
      code: "BILLING_API_ERROR",
      message: shopifyMessage || error.message,
      userMessage: shopifyMessage || error.message,
      errorData: error.errorData,
    };
  }

  if (error instanceof Error) {
    return {
      code: "UNKNOWN",
      message: error.message,
      userMessage: error.message,
    };
  }

  return {
    code: "UNKNOWN",
    message: "Billing request failed",
    userMessage: "Billing request failed",
  };
}

export function isPublicDistributionBillingError(error: unknown): boolean {
  if (error instanceof BillingError) {
    const details = Array.isArray(error.errorData) ? error.errorData : [];
    return details.some((e: { message?: string }) =>
      e?.message?.includes("public distribution")
    );
  }
  return false;
}

export { PUBLIC_DISTRIBUTION_MESSAGE };
