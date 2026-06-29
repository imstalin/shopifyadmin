"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Page,
  Layout,
  Card,
  Text,
  BlockStack,
  InlineGrid,
  Badge,
  Button,
  Banner,
  List,
  InlineStack,
  Spinner,
} from "@shopify/polaris";
import { useShop } from "@/lib/hooks/useShop";
import { PRICING_PLANS } from "@/lib/billing-plans";
import type { BillingStatusResponse, PlanId, PricingPlan } from "@/types";

export default function PricingPage() {
  const { shop, host, isMock } = useShop();
  const searchParams = useSearchParams();
  const billingResult = searchParams.get("billing");

  const [status, setStatus] = useState<BillingStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionPlanId, setActionPlanId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [devFallbackNotice, setDevFallbackNotice] = useState(false);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/billing/status?shop=${encodeURIComponent(shop)}`);
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setStatus(data);
      }
    } catch {
      setError("Failed to load billing status");
    } finally {
      setLoading(false);
    }
  }, [shop]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  async function handleSubscribe(planId: PlanId) {
    setActionPlanId(planId);
    setError("");

    try {
      const res = await fetch("/api/billing/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, shop, host }),
      });
      const data = await res.json();

      if (data.error) {
        setError(data.details || data.error);
        return;
      }

      if (data.devFallback) {
        setDevFallbackNotice(true);
        await loadStatus();
        setError("");
        return;
      }

      if (data.confirmationUrl) {
        const target = window.top || window;
        target.location.href = data.confirmationUrl;
        return;
      }

      await loadStatus();
    } catch {
      setError("Could not start subscription. Please try again.");
    } finally {
      setActionPlanId(null);
    }
  }

  async function handleCancel() {
    setActionPlanId("cancel");
    setError("");

    try {
      const res = await fetch("/api/billing/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shop }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setStatus(data);
      }
    } catch {
      setError("Could not cancel subscription.");
    } finally {
      setActionPlanId(null);
    }
  }

  function getButtonLabel(plan: PricingPlan): string {
    if (!status) return "Loading…";
    if (status.planId === plan.id) return "Current plan";
    if (plan.id === "free") return status.planId === "free" ? "Current plan" : "Downgrade to Free";
    return `Upgrade to ${plan.name}`;
  }

  function isPlanDisabled(plan: PricingPlan): boolean {
    if (!status || loading || actionPlanId !== null) return true;
    if (status.planId === plan.id) return true;
    if (plan.id === "free") return status.planId === "free";
    return false;
  }

  function handlePlanAction(plan: PricingPlan) {
    if (!status || isPlanDisabled(plan)) return;

    if (plan.id === "free" && status.planId !== "free") {
      handleCancel();
      return;
    }

    if (plan.id !== "free") {
      handleSubscribe(plan.id as PlanId);
    }
  }

  return (
    <Page title="Pricing" subtitle="Choose a plan that fits your store">
      <BlockStack gap="500">
        {billingResult === "success" && (
          <Banner tone="success" title="Subscription activated">
            <p>Your plan is now active. Enjoy expanded AI capabilities.</p>
          </Banner>
        )}
        {billingResult === "error" && (
          <Banner tone="critical" title="Billing error">
            <p>We couldn&apos;t confirm your subscription. Please try again or contact support.</p>
          </Banner>
        )}
        {devFallbackNotice && (
          <Banner tone="success" title="Plan updated (dev mode)">
            <p>
              Plan applied locally because Shopify Billing API requires Public distribution.
              Set Public distribution in Partner Dashboard for real billing.
            </p>
          </Banner>
        )}

        {error && (
          <Banner tone="critical">
            <p>{error}</p>
            {error.includes("Public distribution") && (
              <p style={{ marginTop: 8 }}>
                Quick dev fix: set <code>BILLING_DEV_FALLBACK=true</code> in <code>.env</code> and
                restart the server to test plan upgrades locally.
              </p>
            )}
          </Banner>
        )}

        {status && (
          <Banner tone={status.isTest ? "warning" : "info"}>
            <BlockStack gap="100">
              <Text as="p">
                <strong>Current plan:</strong> {status.planName}
                {status.aiActionsPerDay !== null
                  ? ` · ${status.aiActionsPerDay} AI actions/day`
                  : " · Unlimited AI actions"}
              </Text>
              {status.isTest && (
                <Text as="p" variant="bodySm">
                  Test billing mode is on — charges are simulated in Shopify Admin.
                  {isMock && " Mock mode applies plan changes locally without Shopify."}
                </Text>
              )}
            </BlockStack>
          </Banner>
        )}

        {loading && !status ? (
          <InlineStack align="center">
            <Spinner accessibilityLabel="Loading plans" size="large" />
          </InlineStack>
        ) : (
          <InlineGrid columns={{ xs: 1, sm: 2, lg: 4 }} gap="400">
            {PRICING_PLANS.map((plan) => (
              <Card key={plan.id}>
                <BlockStack gap="400">
                  <BlockStack gap="100">
                    <PlanHeader plan={plan} isCurrent={status?.planId === plan.id} />
                    <Text as="p" variant="headingXl">
                      {plan.price}
                    </Text>
                  </BlockStack>
                  <List type="bullet">
                    {plan.features.map((f) => (
                      <List.Item key={f}>{f}</List.Item>
                    ))}
                  </List>
                  <Button
                    fullWidth
                    variant={
                      plan.highlighted && status?.planId !== plan.id ? "primary" : undefined
                    }
                    disabled={isPlanDisabled(plan)}
                    loading={actionPlanId === plan.id || (plan.id === "free" && actionPlanId === "cancel")}
                    onClick={() => handlePlanAction(plan)}
                  >
                    {getButtonLabel(plan)}
                  </Button>
                </BlockStack>
              </Card>
            ))}
          </InlineGrid>
        )}

        {status?.hasActivePayment && status.planId !== "free" && (
          <Layout>
            <Layout.Section>
              <Card>
                <BlockStack gap="200">
                  <Text as="h3" variant="headingSm">
                    Manage subscription
                  </Text>
                  <Text as="p" tone="subdued">
                    Downgrade to Free to cancel your recurring charge. You&apos;ll keep access until
                    the current billing period ends.
                  </Text>
                  <InlineStack>
                    <Button
                      tone="critical"
                      loading={actionPlanId === "cancel"}
                      onClick={handleCancel}
                    >
                      Cancel subscription
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>
            </Layout.Section>
          </Layout>
        )}
      </BlockStack>
    </Page>
  );
}

function PlanHeader({ plan, isCurrent }: { plan: PricingPlan; isCurrent?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
      <Text as="h3" variant="headingMd">
        {plan.name}
      </Text>
      {plan.highlighted && !isCurrent && <Badge tone="success">Popular</Badge>}
      {isCurrent && <Badge tone="info">Current</Badge>}
    </div>
  );
}
