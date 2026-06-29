"use client";

import { motion } from "framer-motion";
import {
  Activity,
  Target,
  Search,
  PackageSearch,
  Zap,
  LineChart,
} from "lucide-react";
import { Section, SectionHeader } from "@/components/landing/section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Activity,
    title: "AI Store Health",
    description: "Continuously monitors your Shopify store.",
    gradient: "from-indigo-500 to-purple-500",
  },
  {
    icon: Target,
    title: "Daily Mission",
    description: "Three high-impact actions every day.",
    gradient: "from-brand to-emerald-400",
  },
  {
    icon: Search,
    title: "AI SEO",
    description: "Titles, descriptions, meta tags, and alt text—optimized automatically.",
    tags: ["Titles", "Descriptions", "Meta Tags", "Alt Text"],
    gradient: "from-violet-500 to-purple-500",
  },
  {
    icon: PackageSearch,
    title: "Inventory Intelligence",
    description: "Find stock risks before customers do.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: Zap,
    title: "Bulk AI Actions",
    description: "Fix hundreds of products in one click.",
    gradient: "from-cyan-500 to-blue-500",
  },
  {
    icon: LineChart,
    title: "Revenue Insights",
    description: "Know exactly what improvements matter most.",
    gradient: "from-pink-500 to-rose-500",
  },
];

export function FeaturesSection() {
  return (
    <Section id="features">
      <SectionHeader
        badge="Features"
        title="Everything you need to run a healthier store"
        description="Powerful AI tools designed for Shopify merchants who want results—not more admin work."
        centered
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="group h-full border-border/50 bg-card/50 backdrop-blur-sm transition-all hover:border-brand/30 hover:shadow-lg hover:shadow-brand/5">
              <CardHeader>
                <div
                  className={`mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg`}
                >
                  <feature.icon className="h-5 w-5 text-white" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
                {feature.tags && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {feature.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
