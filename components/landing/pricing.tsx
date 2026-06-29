"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Section, SectionHeader } from "@/components/landing/section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for getting started",
    features: ["Store Health", "Daily Mission", "10 AI Actions/day", "Weekly Report"],
    cta: "Start Free",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "$19",
    period: "/month",
    description: "For growing stores",
    features: [
      "Everything in Free",
      "100 AI Actions/day",
      "Bulk Fixes",
      "Revenue Insights",
      "Email Reports",
    ],
    cta: "Start Free Trial",
    highlighted: true,
    badge: "Most Popular",
  },
  {
    name: "Pro",
    price: "$49",
    period: "/month",
    description: "For power sellers",
    features: [
      "Unlimited AI Actions",
      "Automation",
      "Advanced Analytics",
      "Priority Support",
      "Multi-store Support",
    ],
    cta: "Start 14-Day Trial",
    highlighted: false,
  },
];

export function PricingSection() {
  return (
    <Section id="pricing">
      <SectionHeader
        badge="Pricing"
        title="Simple, transparent pricing"
        description="Start free and upgrade as your store grows. No hidden fees."
        centered
      />

      <div className="grid gap-8 lg:grid-cols-3">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className={cn(
              "relative flex flex-col rounded-2xl border p-8",
              plan.highlighted
                ? "border-brand/50 bg-gradient-to-b from-brand/5 to-background shadow-xl shadow-brand/10 scale-[1.02] lg:scale-105"
                : "border-border/50 bg-card/50"
            )}
          >
            {plan.badge && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">{plan.badge}</Badge>
            )}

            <div className="mb-6">
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
            </div>

            <ul className="mb-8 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  {feature}
                </li>
              ))}
            </ul>

            <Button
              variant={plan.highlighted ? "default" : "secondary"}
              className="w-full"
              asChild
            >
              <a href="#install">{plan.cta}</a>
            </Button>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
