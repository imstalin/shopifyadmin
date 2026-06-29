"use client";

import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { Section, SectionHeader } from "@/components/landing/section";

const breakdown = [
  { label: "SEO", value: 65, color: "bg-indigo-500" },
  { label: "Catalog", value: 81, color: "bg-brand" },
  { label: "Inventory", value: 59, color: "bg-amber-500" },
  { label: "Marketing", value: 76, color: "bg-purple-500" },
  { label: "Operations", value: 83, color: "bg-cyan-500" },
];

export function StoreHealthSection() {
  const score = 72;
  const circumference = 2 * Math.PI * 88;
  const offset = circumference - (score / 100) * circumference;

  return (
    <Section className="bg-muted/20">
      <SectionHeader
        badge="Analytics"
        title="Your store health at a glance"
        description="One score that tells you exactly where to focus—updated continuously as AI works on your store."
        centered
      />

      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col items-center">
          <div className="relative">
            <svg width="220" height="220" viewBox="0 0 200 200" className="-rotate-90">
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-muted/30"
              />
              <motion.circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke="url(#scoreGradient)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                whileInView={{ strokeDashoffset: offset }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#22C55E" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-sm font-medium text-muted-foreground">Store Health</span>
              <span className="text-5xl font-bold">{score}</span>
              <span className="text-sm text-muted-foreground">/100</span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-4 py-2 text-sm font-medium text-brand">
            <TrendingUp className="h-4 w-4" />
            +9 this week
          </div>
        </div>

        <div className="space-y-5">
          {breakdown.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium">{item.label}</span>
                <span className="text-muted-foreground">{item.value}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className={`h-full rounded-full ${item.color}`}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${item.value}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                />
              </div>
            </motion.div>
          ))}

          <div className="mt-8 rounded-xl border border-border/50 bg-background/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Weekly Trend
            </p>
            <div className="flex items-end gap-1.5 h-16">
              {[45, 52, 58, 61, 65, 68, 72].map((val, i) => (
                <motion.div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-indigo-500 to-purple-500 opacity-80"
                  initial={{ height: 0 }}
                  whileInView={{ height: `${(val / 72) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.5 }}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>Mon</span>
              <span>Today</span>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
