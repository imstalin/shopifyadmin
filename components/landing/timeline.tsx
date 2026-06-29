"use client";

import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { Section, SectionHeader } from "@/components/landing/section";

const timeline = [
  { time: "09:00", event: "Scanned your store", type: "scan" },
  { time: "09:04", event: "Detected 17 issues", type: "detect" },
  { time: "09:06", event: "Generated fixes", type: "fix" },
  { time: "09:09", event: "You approved changes", type: "approve" },
  { time: "09:10", event: "Store Health 72 → 79", type: "result", highlight: true },
  { time: "09:10", event: "Estimated Revenue Opportunity +$180/month", type: "revenue", highlight: true },
];

export function AutomationTimelineSection() {
  return (
    <Section className="overflow-hidden">
      <SectionHeader
        badge="Automation"
        title="Your AI never sleeps"
        description="While you focus on your business, AI Admin Copilot works around the clock to keep your store optimized."
        centered
      />

      <div className="relative mx-auto max-w-lg">
        <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-indigo-500/50 via-purple-500/50 to-brand/50" />

        <div className="space-y-6">
          {timeline.map((item, i) => (
            <motion.div
              key={`${item.time}-${item.event}`}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="relative flex items-start gap-6 pl-14"
            >
              <div
                className={`absolute left-3.5 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                  item.highlight
                    ? "border-brand bg-brand/20"
                    : "border-indigo-500/50 bg-background"
                }`}
              >
                <div
                  className={`h-2 w-2 rounded-full ${
                    item.highlight ? "bg-brand" : "bg-indigo-500"
                  }`}
                />
              </div>

              <div
                className={`flex-1 rounded-xl border p-4 ${
                  item.highlight
                    ? "border-brand/30 bg-brand/5"
                    : "border-border/50 bg-card/50"
                }`}
              >
                <span className="text-xs font-mono text-muted-foreground">{item.time}</span>
                <p className={`mt-1 font-medium ${item.highlight ? "text-brand" : ""}`}>
                  {item.event}
                </p>
              </div>

              {i < timeline.length - 1 && (
                <ArrowDown className="absolute -bottom-4 left-5 h-4 w-4 text-muted-foreground/30 hidden sm:block" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
