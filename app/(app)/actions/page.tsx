"use client";

import { useEffect, useState } from "react";
import {
  Page,
  Layout,
  BlockStack,
  Banner,
  Spinner,
  Text,
} from "@shopify/polaris";
import { useShop, shopFetch } from "@/lib/hooks/useShop";
import { ActionCard } from "@/components/ActionCard";
import { ProductFixModal } from "@/components/ProductFixModal";
import type { RecommendedActionItem } from "@/types";

const ACTION_FIX_MAP: Record<string, { fixType: string; label: string }> = {
  fix_seo_title: { fixType: "seoTitle", label: "Generate SEO title" },
  fix_seo_description: { fixType: "seoDescription", label: "Generate SEO description" },
  improve_title: { fixType: "title", label: "Improve product title" },
  add_tags: { fixType: "tags", label: "Suggest tags" },
};

export default function ActionsPage() {
  const { shop } = useShop();
  const [actions, setActions] = useState<RecommendedActionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [completedId, setCompletedId] = useState<string | null>(null);
  const [modal, setModal] = useState<{
    productId: string;
    productTitle: string;
    fixType: string;
    label: string;
  } | null>(null);

  function loadActions() {
    shopFetch("/api/actions", shop)
      .then((res) => res.json())
      .then((d) => setActions(d.actions?.filter((a: RecommendedActionItem) => a.status === "PENDING").slice(0, 3) || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadActions();
  }, [shop]);

  async function updateStatus(actionId: string, status: string) {
    await fetch("/api/actions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionId, status, shop }),
    });
    if (status === "COMPLETED") setCompletedId(actionId);
    loadActions();
  }

  function handleFix(action: RecommendedActionItem) {
    const fix = ACTION_FIX_MAP[action.actionType];
    if (!fix || !action.productId) return;
    setModal({
      productId: action.productId,
      productTitle: (action.metadata?.productTitle as string) || action.title,
      fixType: fix.fixType,
      label: fix.label,
    });
  }

  const pending = actions.filter((a) => a.status === "PENDING");
  const incomplete = actions.filter((a) => a.status !== "COMPLETED");

  return (
    <Page
      title="Action Center"
      subtitle="Your top 3 priorities — completable in under 2 minutes each"
    >
      {loading ? (
        <Spinner accessibilityLabel="Loading actions" size="large" />
      ) : (
        <Layout>
          <Layout.Section>
            <BlockStack gap="400">
              <Banner tone="warning">
                <p>
                  <strong>Loss aversion alert:</strong> Unresolved issues may cost you discoverability
                  and sales. Focus on these 3 actions today.
                </p>
              </Banner>

              {incomplete.length > 0 && (
                <Text as="p" tone="subdued">
                  {incomplete.length} incomplete task{incomplete.length !== 1 ? "s" : ""} remaining
                  — the Zeigarnik effect keeps them visible until done.
                </Text>
              )}

              {pending.length === 0 ? (
                <Banner tone="success" title="All done for today!">
                  <p>You&apos;ve completed your top actions. Check back tomorrow for new priorities.</p>
                </Banner>
              ) : (
                pending.map((action, i) => (
                  <ActionCard
                    key={action.id}
                    action={action}
                    rank={i + 1}
                    onComplete={(id) => updateStatus(id, "COMPLETED")}
                    onIgnore={(id) => updateStatus(id, "IGNORED")}
                    onFix={ACTION_FIX_MAP[action.actionType] ? handleFix : undefined}
                    showCompletionBanner={completedId === action.id}
                  />
                ))
              )}
            </BlockStack>
          </Layout.Section>
        </Layout>
      )}

      {modal && (
        <ProductFixModal
          open={!!modal}
          onClose={() => {
            setModal(null);
            loadActions();
          }}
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
