"use client";

import { useEffect, useState } from "react";
import {
  Page,
  Layout,
  Card,
  Text,
  BlockStack,
  Button,
  Badge,
  Spinner,
  Banner,
  InlineStack,
} from "@shopify/polaris";
import { useShop, shopFetch } from "@/lib/hooks/useShop";
import { ProductFixModal } from "@/components/ProductFixModal";
import { ISSUE_LABELS } from "@/lib/utils";
import type { ProductIssueRecord } from "@/types";

const FIX_MAP: Record<string, { fixType: string; label: string }> = {
  MISSING_SEO_TITLE: { fixType: "seoTitle", label: "Generate SEO title" },
  MISSING_SEO_DESCRIPTION: { fixType: "seoDescription", label: "Generate SEO description" },
  WEAK_TITLE: { fixType: "title", label: "Improve product title" },
  MISSING_TAGS: { fixType: "tags", label: "Suggest tags" },
};

export default function IssuesPage() {
  const { shop } = useShop();
  const [issues, setIssues] = useState<ProductIssueRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{
    productId: string;
    productTitle: string;
    fixType: string;
    label: string;
  } | null>(null);

  useEffect(() => {
    shopFetch("/api/products/issues", shop)
      .then((res) => res.json())
      .then((d) => {
        setIssues(d.issues || []);
      })
      .finally(() => setLoading(false));
  }, [shop]);

  const grouped = issues.reduce(
    (acc, issue) => {
      const key = issue.shopifyId;
      if (!acc[key]) acc[key] = { title: issue.productTitle, issues: [] };
      acc[key].issues.push(issue);
      return acc;
    },
    {} as Record<string, { title: string; issues: ProductIssueRecord[] }>
  );

  return (
    <Page title="Product Issues" subtitle="Detect and fix catalog gaps">
      {loading ? (
        <Spinner accessibilityLabel="Loading issues" size="large" />
      ) : (
        <Layout>
          <Layout.Section>
            <BlockStack gap="400">
              {Object.entries(grouped).length === 0 ? (
                <Banner tone="success">No product issues found!</Banner>
              ) : (
                Object.entries(grouped).map(([productId, group]) => (
                  <Card key={productId}>
                    <BlockStack gap="300">
                      <InlineStack align="space-between">
                        <Text as="h3" variant="headingSm">
                          {group.title}
                        </Text>
                        <Badge tone="warning">{`${group.issues.length} issues`}</Badge>
                      </InlineStack>

                      <BlockStack gap="200">
                        {group.issues.map((issue, i) => {
                          const fix = FIX_MAP[issue.issueType];
                          return (
                            <InlineStack key={i} align="space-between" blockAlign="center">
                              <BlockStack gap="100">
                                <Text as="span">{ISSUE_LABELS[issue.issueType]}</Text>
                                {issue.details && (
                                  <Text as="span" tone="subdued" variant="bodySm">
                                    {issue.details}
                                  </Text>
                                )}
                              </BlockStack>
                              {fix && (
                                <Button
                                  size="slim"
                                  onClick={() =>
                                    setModal({
                                      productId,
                                      productTitle: group.title,
                                      fixType: fix.fixType,
                                      label: fix.label,
                                    })
                                  }
                                >
                                  {fix.label}
                                </Button>
                              )}
                            </InlineStack>
                          );
                        })}
                      </BlockStack>

                      {!group.issues.some((i) => FIX_MAP[i.issueType]) && (
                        <Text as="p" tone="subdued" variant="bodySm">
                          Fix manually in Shopify Admin (image upload, inventory, publish).
                        </Text>
                      )}
                    </BlockStack>
                  </Card>
                ))
              )}
            </BlockStack>
          </Layout.Section>
        </Layout>
      )}

      {modal && (
        <ProductFixModal
          open={!!modal}
          onClose={() => setModal(null)}
          shop={shop}
          productId={modal.productId}
          productTitle={modal.productTitle}
          fixType={modal.fixType}
          fixLabel={modal.label}
        />
      )}
    </Page>
  );
}
