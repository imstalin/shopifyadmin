"use client";

import { useState, useEffect } from "react";
import {
  Modal,
  Text,
  BlockStack,
  InlineStack,
  Button,
  Banner,
  TextField,
  Spinner,
} from "@shopify/polaris";
import type { AIProductFix } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  shop: string;
  productId: string;
  productTitle: string;
  fixType: string;
  fixLabel: string;
}

export function ProductFixModal({
  open,
  onClose,
  shop,
  productId,
  productTitle,
  fixType,
  fixLabel,
}: Props) {
  const [step, setStep] = useState<"preview" | "confirm" | "success">("preview");
  const [fix, setFix] = useState<AIProductFix | null>(null);
  const [editedValue, setEditedValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (open) {
      loadPreview();
    }
  }, [open, productId, fixType]);

  async function loadPreview() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/products/fix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shop, productId, fixType, preview: true }),
      });
      const data = await res.json();
      if (data.fix) {
        setFix(data.fix);
        setEditedValue(data.fix.suggested);
        setStep("preview");
      } else {
        setError(data.error || "Failed to generate preview");
      }
    } catch {
      setError("Failed to generate preview");
    } finally {
      setLoading(false);
    }
  }

  async function applyFix() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/products/fix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shop,
          productId,
          fixType,
          preview: false,
          approved: true,
          value: editedValue,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage(data.message);
        setStep("success");
      } else {
        setError(data.error || "Update failed");
      }
    } catch {
      setError("Update failed");
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setStep("preview");
    setFix(null);
    setEditedValue("");
    setError("");
    setSuccessMessage("");
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={fixLabel}
      primaryAction={
        step === "preview"
          ? {
              content: "Continue to confirm",
              onAction: () => setStep("confirm"),
              disabled: !fix || loading,
            }
          : step === "confirm"
            ? {
                content: "Apply to Shopify",
                onAction: applyFix,
                loading,
              }
            : {
                content: "Done",
                onAction: handleClose,
              }
      }
      secondaryActions={
        step !== "success"
          ? [{ content: "Cancel", onAction: handleClose }]
          : undefined
      }
    >
      <Modal.Section>
        <BlockStack gap="400">
          <Text as="p" tone="subdued">
            Product: {productTitle}
          </Text>

          {error && <Banner tone="critical">{error}</Banner>}

          {loading && !fix && (
            <InlineStack align="center" gap="200">
              <Spinner size="small" />
              <Text as="span">Generating AI suggestion…</Text>
            </InlineStack>
          )}

          {step === "preview" && fix && (
            <BlockStack gap="300">
              <Banner tone="info">
                Preview only — nothing changes until you confirm.
              </Banner>
              <BlockStack gap="100">
                <Text as="span" variant="bodySm" tone="subdued">
                  Current
                </Text>
                <Text as="p">{fix.current || "(empty)"}</Text>
              </BlockStack>
              <TextField
                label="Suggested (editable)"
                value={editedValue}
                onChange={setEditedValue}
                multiline={fixType === "description" || fixType === "seoDescription"}
                autoComplete="off"
              />
            </BlockStack>
          )}

          {step === "confirm" && (
            <BlockStack gap="300">
              <Banner tone="warning">
                This will update your product in Shopify. Review carefully.
              </Banner>
              <Text as="p">{editedValue}</Text>
            </BlockStack>
          )}

          {step === "success" && (
            <Banner tone="success" title="Updated successfully">
              <p>{successMessage}</p>
            </Banner>
          )}
        </BlockStack>
      </Modal.Section>
    </Modal>
  );
}
