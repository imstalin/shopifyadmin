"use client";

import {
  Card,
  Text,
  BlockStack,
  InlineStack,
  Badge,
  DataTable,
} from "@shopify/polaris";
import { ISSUE_LABELS } from "@/lib/utils";
import type { ProductIssueRecord } from "@/types";

interface Props {
  issues: ProductIssueRecord[];
}

export function IssuesSummary({ issues }: Props) {
  const counts = issues.reduce(
    (acc, issue) => {
      acc[issue.issueType] = (acc[issue.issueType] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const rows = Object.entries(counts).map(([type, count]) => [
    ISSUE_LABELS[type] || type,
    count,
    count >= 3 ? "High" : count >= 2 ? "Medium" : "Low",
  ]);

  return (
    <Card>
      <BlockStack gap="400">
        <InlineStack align="space-between">
          <Text as="h2" variant="headingMd">
            Product Issues
          </Text>
          <Badge tone={issues.length > 5 ? "critical" : "warning"}>
            {`${issues.length} total`}
          </Badge>
        </InlineStack>

        {issues.length === 0 ? (
          <Text as="p" tone="subdued">
            No issues detected — your catalog looks healthy.
          </Text>
        ) : (
          <DataTable
            columnContentTypes={["text", "numeric", "text"]}
            headings={["Issue type", "Count", "Priority"]}
            rows={rows}
          />
        )}
      </BlockStack>
    </Card>
  );
}
