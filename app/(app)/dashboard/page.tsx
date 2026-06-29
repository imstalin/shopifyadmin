"use client";

import { useEffect, useState } from "react";
import {
  Page,
  Layout,
  Card,
  Text,
  BlockStack,
  InlineStack,
  Badge,
  Banner,
  Spinner,
  InlineGrid,
} from "@shopify/polaris";
import { useShop, shopFetch } from "@/lib/hooks/useShop";
import { HealthScoreCard } from "@/components/HealthScoreCard";
import { ActionCard } from "@/components/ActionCard";
import { IssuesSummary } from "@/components/IssuesSummary";
import type { DashboardData } from "@/types";

export default function DashboardPage() {
  const { shop } = useShop();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    shopFetch("/api/dashboard", shop)
      .then(async (res) => {
        const d = await res.json();
        if (res.status === 403 && d.code === "SCOPE_ERROR") {
          setError(d.error);
          return;
        }
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch(() => setError("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, [shop]);

  if (loading) {
    return (
      <Page title="Dashboard">
        <InlineStack align="center">
          <Spinner accessibilityLabel="Loading dashboard" size="large" />
        </InlineStack>
      </Page>
    );
  }

  if (error || !data) {
    const isAuthError = error === "Not authenticated";
    const isScopeError = error?.includes("read_products") || error?.includes("Missing");
    return (
      <Page title="Dashboard">
        <Banner
          tone="critical"
          action={
            isAuthError || isScopeError
              ? {
                  content: isScopeError ? "Reinstall app" : "Connect store",
                  url: `/api/auth?shop=${encodeURIComponent(shop)}`,
                }
              : undefined
          }
        >
          {isScopeError ? (
            <>
              {error}
              <br />
              <br />
              In Partner Dashboard → your app → <strong>Configuration</strong>, enable{" "}
              <strong>read_products</strong> and <strong>write_products</strong>, then click
              Reinstall app above.
            </>
          ) : isAuthError ? (
            "Your store is not connected yet. Click Connect store to authorize the app."
          ) : (
            error || "Unable to load dashboard"
          )}
        </Banner>
      </Page>
    );
  }

  return (
    <Page
      title="Dashboard"
      subtitle="Run your Shopify store smarter in 10 minutes a day."
    >
      <BlockStack gap="500">
        <Banner tone="info">
          <p>
            <strong>Today&apos;s mission:</strong> {data.summary.mission}
          </p>
        </Banner>

        <InlineGrid columns={{ xs: 1, md: 2 }} gap="400">
          <HealthScoreCard health={data.health} />

          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                Revenue & Orders
              </Text>
              <InlineStack gap="400">
                <BlockStack gap="100">
                  <Text as="span" tone="subdued">
                    Today&apos;s revenue
                  </Text>
                  <Text as="p" variant="headingLg">
                    {data.orderSummary.todayRevenue}
                  </Text>
                </BlockStack>
                <BlockStack gap="100">
                  <Text as="span" tone="subdued">
                    Orders today
                  </Text>
                  <Text as="p" variant="headingLg">
                    {data.orderSummary.todayOrders}
                  </Text>
                </BlockStack>
                <BlockStack gap="100">
                  <Text as="span" tone="subdued">
                    Pending
                  </Text>
                  <Badge tone="attention">{String(data.orderSummary.pendingOrders)}</Badge>
                </BlockStack>
              </InlineStack>
            </BlockStack>
          </Card>
        </InlineGrid>

        <Layout>
          <Layout.Section>
            <BlockStack gap="300">
              <Text as="h2" variant="headingMd">
                Top 3 recommended actions
              </Text>
              {data.actions.length === 0 ? (
                <Banner tone="success">All caught up — no pending actions!</Banner>
              ) : (
                data.actions.map((action, i) => (
                  <ActionCard key={action.id || i} action={action} rank={i + 1} />
                ))
              )}
            </BlockStack>
          </Layout.Section>
          <Layout.Section variant="oneThird">
            <IssuesSummary issues={data.issues} />
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
