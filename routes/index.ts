/** Central route definitions for pages and API */
export const APP_ROUTES = {
  home: "/",
  dashboard: "/dashboard",
  chat: "/chat",
  issues: "/issues",
  actions: "/actions",
  pricing: "/pricing",
  settings: "/settings",
} as const;

export const API_ROUTES = {
  auth: "/api/auth",
  authCallback: "/api/auth/callback",
  dashboard: "/api/dashboard",
  chat: "/api/chat",
  actions: "/api/actions",
  productIssues: "/api/products/issues",
  productFix: "/api/products/fix",
  billingStatus: "/api/billing/status",
  billingSubscribe: "/api/billing/subscribe",
  billingCallback: "/api/billing/callback",
  billingCancel: "/api/billing/cancel",
} as const;
