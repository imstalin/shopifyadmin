"use client";

import {
  Card,
  Text,
  BlockStack,
  InlineStack,
  Button,
  Badge,
  Banner,
} from "@shopify/polaris";
import type { RecommendedActionItem } from "@/types";

interface Props {
  action: RecommendedActionItem;
  rank: number;
  onComplete?: (id: string) => void;
  onIgnore?: (id: string) => void;
  onFix?: (action: RecommendedActionItem) => void;
  showCompletionBanner?: boolean;
}

export function ActionCard({
  action,
  rank,
  onComplete,
  onIgnore,
  onFix,
  showCompletionBanner,
}: Props) {
  const statusTone =
    action.status === "COMPLETED"
      ? "success"
      : action.status === "IGNORED"
        ? undefined
        : "attention";

  return (
    <Card>
      <BlockStack gap="300">
        {showCompletionBanner && action.status === "COMPLETED" && (
          <Banner tone="success" title="Great work!">
            <p>You completed &quot;{action.title}&quot; — your store health is improving.</p>
          </Banner>
        )}

        <InlineStack align="space-between" blockAlign="start">
          <BlockStack gap="100">
            <InlineStack gap="200" blockAlign="center">
              <Badge tone="info">{`#${rank}`}</Badge>
              <Text as="h3" variant="headingSm">
                {action.title}
              </Text>
            </InlineStack>
            {action.status && (
              <Badge tone={statusTone}>{action.status.toLowerCase()}</Badge>
            )}
          </BlockStack>
          <Badge tone="warning">{action.timeToComplete}</Badge>
        </InlineStack>

        <Text as="p" tone="subdued">
          {action.whyItMatters}
        </Text>

        <BoxedImpact text={action.estimatedImpact} />

        {action.status === "PENDING" && (
          <InlineStack gap="200">
            {onFix && (
              <Button variant="primary" onClick={() => onFix(action)}>
                Fix now
              </Button>
            )}
            {onComplete && action.id && (
              <Button onClick={() => onComplete(action.id!)}>Mark complete</Button>
            )}
            {onIgnore && action.id && (
              <Button tone="critical" variant="plain" onClick={() => onIgnore(action.id!)}>
                Ignore
              </Button>
            )}
          </InlineStack>
        )}
      </BlockStack>
    </Card>
  );
}

function BoxedImpact({ text }: { text: string }) {
  return (
    <div style={{ background: "var(--p-color-bg-surface-secondary)", padding: "8px 12px", borderRadius: "8px" }}>
      <Text as="p" variant="bodySm">
        <Text as="span" fontWeight="semibold">
          Impact:{" "}
        </Text>
        {text}
      </Text>
    </div>
  );
}
