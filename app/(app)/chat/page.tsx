"use client";

import { Page, Layout } from "@shopify/polaris";
import { useShop } from "@/lib/hooks/useShop";
import { ChatPanel } from "@/components/ChatPanel";

export default function ChatPage() {
  const { shop } = useShop();

  return (
    <Page title="AI Admin Chat" subtitle="Ask questions about your store">
      <Layout>
        <Layout.Section>
          <ChatPanel shop={shop} />
        </Layout.Section>
      </Layout>
    </Page>
  );
}
