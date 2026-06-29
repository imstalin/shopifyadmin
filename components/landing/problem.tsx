"use client";

import { motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { Section, SectionHeader } from "@/components/landing/section";

const problems = [
  "SEO problems",
  "Missing product images",
  "Inventory mistakes",
  "Slow manual updates",
  "Low store health",
  "Too many admin tasks",
];

export function ProblemSection() {
  return (
    <Section>
      <SectionHeader
        title="Running a Shopify store shouldn't feel like another full-time job."
        centered
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-16">
        {problems.map((problem, i) => (
          <motion.div
            key={problem}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="flex items-center gap-3 rounded-xl border border-red-500/10 bg-red-500/5 px-5 py-4 dark:bg-red-500/10"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-500/10">
              <X className="h-4 w-4 text-red-500" />
            </div>
            <span className="font-medium">{problem}</span>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="relative overflow-hidden rounded-2xl border border-brand/20 bg-gradient-to-r from-brand/10 via-indigo-500/10 to-purple-500/10 p-8 md:p-12 text-center"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-brand/5 to-transparent" />
        <p className="relative text-2xl font-bold sm:text-3xl md:text-4xl">
          AI Admin Copilot handles them automatically.
        </p>
        <p className="relative mt-4 text-muted-foreground max-w-2xl mx-auto">
          Stop drowning in admin work. Let AI detect, prioritize, and fix the issues that matter
          most—while you focus on growing your brand.
        </p>
        <a
          href="#how-it-works"
          className="relative mt-6 inline-flex items-center gap-2 text-brand font-semibold hover:underline"
        >
          See how it works
          <ArrowRight className="h-4 w-4" />
        </a>
      </motion.div>
    </Section>
  );
}
