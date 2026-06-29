"use client";

import {
  Page,
  Layout,
  Card,
  Text,
  BlockStack,
  Banner,
  Badge,
  InlineStack,
} from "@shopify/polaris";
import { useShop } from "@/lib/hooks/useShop";

export default function SettingsPage() {
  const { shop, isMock } = useShop();

  return (
    <Page title="Settings">
      <Layout>
        <Layout.AnnotatedSection
          title="Store connection"
          description="Your connected Shopify store and app configuration."
        >
          <Card>
            <BlockStack gap="300">
              <InlineStack gap="200">
                <Text as="span" fontWeight="semibold">
                  Shop domain:
                </Text>
                <Text as="span">{shop}</Text>
              </InlineStack>
              <InlineStack gap="200">
                <Text as="span" fontWeight="semibold">
                  Mode:
                </Text>
                <Badge tone={isMock ? "attention" : "success"}>
                  {isMock ? "Mock mode" : "Live Shopify"}
                </Badge>
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.AnnotatedSection>

        <Layout.AnnotatedSection
          title="AI configuration"
          description="Configure OpenAI for enhanced responses."
        >
          <Card>
            <BlockStack gap="300">
              <Banner tone="info">
                Set OPENAI_API_KEY in your environment for full AI capabilities. Mock mode uses
                rule-based fallbacks.
              </Banner>
              <Text as="p" tone="subdued">
                Model: {process.env.NEXT_PUBLIC_OPENAI_MODEL || "gpt-4o-mini (server-side)"}
              </Text>
            </BlockStack>
          </Card>
        </Layout.AnnotatedSection>

        <Layout.AnnotatedSection
          title="Safety"
          description="All Shopify writes require preview and merchant approval."
        >
          <Card>
            <BlockStack gap="200">
              <Text as="p">
                AI Admin Copilot never modifies your store without explicit confirmation. Every
                product update follows: Preview → Confirm → Apply → Success.
              </Text>
            </BlockStack>
          </Card>
        </Layout.AnnotatedSection>
      </Layout>
    </Page>
  );
}
