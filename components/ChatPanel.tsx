"use client";

import { useState, useRef, useEffect } from "react";
import {
  Card,
  Text,
  BlockStack,
  TextField,
  Button,
  InlineStack,
  Box,
  Spinner,
} from "@shopify/polaris";
import type { ChatMessage } from "@/types";

const SUGGESTIONS = [
  "Which products need attention?",
  "Show low inventory products",
  "Which products are missing SEO?",
  "Summarize my store today",
];

interface Props {
  shop: string;
}

export function ChatPanel({ shop }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your AI Admin Copilot. Ask me about product issues, inventory, SEO, or get a store summary.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text.trim(), shop }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "Sorry, I couldn't process that." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <BlockStack gap="400">
        <Text as="h2" variant="headingMd">
          AI Admin Chat
        </Text>

        <Box
          background="bg-surface-secondary"
          padding="400"
          borderRadius="200"
          minHeight="320px"
        >
          <BlockStack gap="300">
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "85%",
                  padding: "10px 14px",
                  borderRadius: "12px",
                  background:
                    msg.role === "user"
                      ? "var(--p-color-bg-fill-brand)"
                      : "var(--p-color-bg-surface)",
                  color: msg.role === "user" ? "white" : "inherit",
                }}
              >
                <Text as="p" variant="bodyMd">
                  {msg.content.split("\n").map((line, j) => (
                    <span key={j}>
                      {line.replace(/\*\*(.*?)\*\*/g, "$1")}
                      {j < msg.content.split("\n").length - 1 && <br />}
                    </span>
                  ))}
                </Text>
              </div>
            ))}
            {loading && (
              <InlineStack gap="200">
                <Spinner size="small" />
                <Text as="span" tone="subdued">
                  Thinking…
                </Text>
              </InlineStack>
            )}
            <div ref={bottomRef} />
          </BlockStack>
        </Box>

        <InlineStack gap="200" wrap>
          {SUGGESTIONS.map((s) => (
            <Button key={s} size="slim" onClick={() => sendMessage(s)}>
              {s}
            </Button>
          ))}
        </InlineStack>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
        >
          <InlineStack gap="200" blockAlign="end">
            <div style={{ flex: 1 }}>
              <TextField
                label="Message"
                labelHidden
                value={input}
                onChange={setInput}
                placeholder="Ask about your store…"
                autoComplete="off"
              />
            </div>
            <Button variant="primary" submit loading={loading}>
              Send
            </Button>
          </InlineStack>
        </form>
      </BlockStack>
    </Card>
  );
}
