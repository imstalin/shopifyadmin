"use client";

import { Section, SectionHeader } from "@/components/landing/section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "How does AI Admin Copilot work?",
    answer:
      "AI Admin Copilot connects to your Shopify store and continuously scans products, SEO, inventory, and store health. Each day, it surfaces your top three highest-impact actions. AI generates fixes, and you review and approve them in minutes.",
  },
  {
    question: "Does AI automatically change my store?",
    answer:
      "No. AI Admin Copilot never makes changes without your approval. All fixes are presented for review first—you stay in full control of what gets published to your store.",
  },
  {
    question: "Can I review every change?",
    answer:
      "Absolutely. Every AI-generated change is shown in a clear before/after view. You can approve individual changes, edit them, or dismiss them entirely.",
  },
  {
    question: "Does it support Shopify Plus?",
    answer:
      "Yes. AI Admin Copilot works with all Shopify plans including Shopify Plus. Pro plan includes multi-store support for merchants managing multiple brands.",
  },
  {
    question: "How is billing handled?",
    answer:
      "Billing is handled through Shopify's native billing system. Charges appear on your regular Shopify invoice. You can upgrade, downgrade, or cancel anytime from your Shopify Admin.",
  },
  {
    question: "Can I uninstall anytime?",
    answer:
      "Yes. You can uninstall AI Admin Copilot from your Shopify Admin at any time. Your store data remains unchanged, and any approved changes stay in place.",
  },
];

export function FAQSection() {
  return (
    <Section id="faq" className="bg-muted/20">
      <SectionHeader
        badge="FAQ"
        title="Frequently asked questions"
        centered
      />

      <Accordion type="single" collapsible className="mx-auto max-w-2xl">
        {faqs.map((faq, i) => (
          <AccordionItem key={i} value={`item-${i}`}>
            <AccordionTrigger>{faq.question}</AccordionTrigger>
            <AccordionContent>{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
}
