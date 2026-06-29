"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Play,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GradientOrb } from "@/components/landing/particles";

const missions = [
  "Add alt text to 12 products",
  "Optimize 6 SEO titles",
  "Archive 3 discontinued products",
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-32">
      <GradientOrb />
      <div className="absolute inset-0 bg-gradient-hero" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <Badge variant="gradient" className="mb-6">
              <Sparkles className="mr-1 h-3 w-3" />
              AI-Powered Shopify Operations
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]">
              Your AI Operations Manager for{" "}
              <span className="text-gradient-brand">Shopify</span>
            </h1>

            <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-xl">
              Spend just <strong className="text-foreground">10 minutes a day</strong> improving
              your Shopify store. AI identifies your highest-impact tasks, fixes SEO, optimizes
              your catalog, manages inventory, and helps your business grow—without the overwhelm.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" asChild>
                <a href="#install">
                  Install on Shopify
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <a href="#how-it-works">
                  <Play className="h-4 w-4" />
                  Watch Demo
                </a>
              </Button>
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              Free plan available · No credit card required · Setup in 2 minutes
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <DashboardMockup />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function DashboardMockup() {
  return (
    <div className="relative animate-float">
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-brand/20 blur-2xl" />
      <div className="relative glass-card gradient-border p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Dashboard
            </p>
            <p className="text-sm font-semibold">Good morning, Merchant</p>
          </div>
          <Badge variant="secondary" className="gap-1">
            <span className="h-2 w-2 rounded-full bg-brand animate-pulse" />
            Live
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <MetricCard
            icon={<TrendingUp className="h-4 w-4 text-brand" />}
            label="Store Health"
            value="72"
            suffix="/100"
            highlight
          />
          <MetricCard
            icon={<Zap className="h-4 w-4 text-amber-500" />}
            label="Potential Gain"
            value="+11"
            suffix=" Health"
          />
          <MetricCard
            icon={<TrendingUp className="h-4 w-4 text-indigo-500" />}
            label="Est. Revenue"
            value="$420"
            suffix="/mo"
            className="col-span-2 sm:col-span-1"
          />
          <MetricCard
            icon={<Clock className="h-4 w-4 text-purple-500" />}
            label="Time Saved"
            value="42"
            suffix=" min"
          />
        </div>

        <div className="mt-4 rounded-xl border border-border/50 bg-background/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold">Today&apos;s Mission</p>
            <span className="text-xs text-muted-foreground">3 Tasks</span>
          </div>
          <ul className="space-y-2">
            {missions.map((task, i) => (
              <motion.li
                key={task}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.15 }}
                className="flex items-start gap-2 text-sm"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{task}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        <motion.div
          className="absolute -right-3 -top-3 rounded-xl glass-card px-3 py-2 text-xs font-medium shadow-lg"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="text-gradient">AI analyzing store...</span>
        </motion.div>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  suffix,
  highlight,
  className,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  suffix?: string;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-border/50 bg-background/60 p-3 backdrop-blur-sm ${
        highlight ? "ring-1 ring-brand/30" : ""
      } ${className ?? ""}`}
    >
      <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="text-xl font-bold">
        {value}
        {suffix && <span className="text-sm font-normal text-muted-foreground">{suffix}</span>}
      </p>
    </div>
  );
}
