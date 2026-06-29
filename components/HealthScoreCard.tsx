"use client";

import {
  Card,
  Text,
  BlockStack,
  InlineStack,
  ProgressBar,
  Badge,
  Box,
} from "@shopify/polaris";
import type { StoreHealthScore } from "@/types";

interface Props {
  health: StoreHealthScore;
}

export function HealthScoreCard({ health }: Props) {
  const progress = Math.round((health.current / health.target) * 100);

  return (
    <Card>
      <BlockStack gap="400">
        <InlineStack align="space-between" blockAlign="center">
          <Text as="h2" variant="headingMd">
            Store Health Score
          </Text>
          <Badge tone={health.current >= 70 ? "success" : health.current >= 50 ? "warning" : "critical"}>
            {`${health.current}/100`}
          </Badge>
        </InlineStack>

        <BlockStack gap="200">
          <InlineStack align="space-between">
            <Text as="span" tone="subdued">
              Target: {health.target}
            </Text>
            <Text as="span" tone="subdued">
              {progress}%
            </Text>
          </InlineStack>
          <ProgressBar progress={progress} tone="primary" size="small" />
        </BlockStack>

        <Box background="bg-surface-secondary" padding="300" borderRadius="200">
          <Text as="p" variant="bodySm">
            Complete today&apos;s 3 tasks to improve score by{" "}
            <Text as="span" fontWeight="semibold">
              +{health.potentialGain} points
            </Text>
          </Text>
        </Box>

        <BlockStack gap="100">
          <Text as="h3" variant="headingSm">
            Breakdown
          </Text>
          {Object.entries(health.breakdown).map(([key, value]) => (
            <InlineStack key={key} align="space-between">
              <Text as="span" variant="bodySm" tone="subdued">
                {formatBreakdownLabel(key)}
              </Text>
              <Text as="span" variant="bodySm">
                {value}%
              </Text>
            </InlineStack>
          ))}
        </BlockStack>
      </BlockStack>
    </Card>
  );
}

function formatBreakdownLabel(key: string): string {
  const labels: Record<string, string> = {
    productCompleteness: "Product completeness",
    seoCompleteness: "SEO completeness",
    inventoryHealth: "Inventory health",
    publishingReadiness: "Publishing readiness",
    tagQuality: "Tag quality",
  };
  return labels[key] || key;
}
