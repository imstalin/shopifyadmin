"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  Package,
  Search,
  BarChart3,
  Layers,
  Gauge,
  Heart,
} from "lucide-react";
import { Section, SectionHeader } from "@/components/landing/section";
import { Badge } from "@/components/ui/badge";

const detectChecks = [
  { icon: Package, label: "Products" },
  { icon: Search, label: "SEO" },
  { icon: Layers, label: "Inventory" },
  { icon: BarChart3, label: "Collections" },
  { icon: Gauge, label: "Performance" },
  { icon: Heart, label: "Store Health" },
];

const missions = ["Fix SEO", "Update inventory", "Improve product descriptions"];

export function HowItWorksSection() {
  return (
    <Section id="how-it-works">
      <SectionHeader
        badge="How it works"
        title="Three simple steps to a healthier store"
        description="AI does the heavy lifting. You spend 10 minutes reviewing and approving."
        centered
      />

      <div className="grid gap-8 md:grid-cols-3">
        <StepCard
          step={1}
          title="Detect"
          description="AI scans your Shopify store continuously."
          delay={0}
        >
          <div className="mt-4 grid grid-cols-2 gap-2">
            {detectChecks.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-lg border border-border/50 bg-background/50 px-3 py-2 text-xs"
              >
                <Icon className="h-3.5 w-3.5 text-indigo-500" />
                {label}
              </div>
            ))}
          </div>
        </StepCard>

        <StepCard
          step={2}
          title="Prioritize"
          description="Instead of hundreds of issues, AI chooses only the top three actions with the highest impact."
          delay={0.15}
        >
          <div className="mt-4 rounded-xl border border-border/50 bg-background/50 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Today&apos;s Mission
            </p>
            <ol className="space-y-2">
              {missions.map((task, i) => (
                <li key={task} className="flex items-center gap-2 text-sm">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/10 text-xs font-bold text-indigo-500">
                    {i + 1}
                  </span>
                  {task}
                </li>
              ))}
            </ol>
          </div>
        </StepCard>

        <StepCard
          step={3}
          title="Fix"
          description="AI performs the work. Merchant simply reviews and approves."
          delay={0.3}
        >
          <div className="mt-4 space-y-2">
            {["AI generates fixes", "You review changes", "One-click approve"].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-brand" />
                {item}
              </div>
            ))}
          </div>
        </StepCard>
      </div>
    </Section>
  );
}

function StepCard({
  step,
  title,
  description,
  children,
  delay,
  className,
}: {
  step: number;
  title: string;
  description: string;
  children: React.ReactNode;
  delay: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className={`glass-card p-6 ${className ?? ""}`}
    >
      <Badge variant="gradient" className="mb-4">
        Step {step}
      </Badge>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{description}</p>
      {children}
    </motion.div>
  );
}
