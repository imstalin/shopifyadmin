import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Shopify's Node adapter expects an http.ServerResponse-like object.
 * NextResponse does not implement getHeaders/setHeader/write/end.
 */
export type ShopifyRawResponse = {
  statusCode: number;
  statusMessage: string;
  getHeaders: () => Record<string, string | number | string[]>;
  setHeader: (name: string, value: string | number | readonly string[]) => void;
  write: (chunk: unknown) => void;
  end: () => void;
};

export function createShopifyRawResponse(): ShopifyRawResponse {
  const headers: Record<string, string | number | string[]> = {};

  return {
    statusCode: 200,
    statusMessage: "OK",
    getHeaders: () => ({ ...headers }),
    setHeader(name, value) {
      headers[name.toLowerCase()] = value as string | number | string[];
    },
    write() {},
    end() {},
  };
}

export function toShopifyRawRequest(request: NextRequest) {
  const url = new URL(request.url);
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key] = value;
  });

  return {
    headers,
    method: request.method,
    url: `${url.pathname}${url.search}`,
    originalUrl: `${url.pathname}${url.search}`,
  };
}

function appendSetCookie(response: NextResponse, value: string) {
  response.headers.append("set-cookie", value);
}

export function shopifyResponseToNext(rawResponse: ShopifyRawResponse): NextResponse {
  const headers = rawResponse.getHeaders();
  const location = headers["location"];

  if (
    typeof location === "string" &&
    rawResponse.statusCode >= 300 &&
    rawResponse.statusCode < 400
  ) {
    const response = NextResponse.redirect(location, rawResponse.statusCode);

    for (const [key, value] of Object.entries(headers)) {
      const lower = key.toLowerCase();
      if (lower === "location") continue;

      if (lower === "set-cookie") {
        if (Array.isArray(value)) {
          value.forEach((v) => appendSetCookie(response, String(v)));
        } else {
          appendSetCookie(response, String(value));
        }
        continue;
      }

      if (typeof value === "string") {
        response.headers.set(key, value);
      }
    }

    return response;
  }

  return new NextResponse(null, {
    status: rawResponse.statusCode,
    headers: Object.fromEntries(
      Object.entries(headers).filter(([, v]) => typeof v === "string")
    ) as Record<string, string>,
  });
}

export function buildAuthRedirectUrl(shop: string, host?: string | null): string {
  const params = new URLSearchParams({ shop });
  if (host) params.set("host", host);
  return `/api/auth?${params.toString()}`;
}
