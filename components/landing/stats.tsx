"use client";

import { motion } from "framer-motion";
import { Clock, Percent, Package, Shield } from "lucide-react";
import { Section } from "@/components/landing/section";

const stats = [
  {
    icon: Clock,
    value: "10 Minutes",
    label: "Daily commitment",
    color: "text-brand",
  },
  {
    icon: Percent,
    value: "90%",
    label: "Less repetitive admin work",
    color: "text-indigo-500",
  },
  {
    icon: Package,
    value: "500+",
    label: "Products optimized in minutes",
    color: "text-purple-500",
  },
  {
    icon: Shield,
    value: "24/7",
    label: "Continuous AI monitoring",
    color: "text-cyan-500",
  },
];

export function StatsSection() {
  return (
    <Section className="border-y border-border/50 bg-muted/20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Why merchants love it</h2>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 text-center"
          >
            <stat.icon className={`mx-auto mb-4 h-8 w-8 ${stat.color}`} />
            <p className="text-3xl font-bold">{stat.value}</p>
            <p className="mt-2 text-sm text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
