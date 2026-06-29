"use client";

import { Section } from "@/components/landing/section";

const logos = [
  { name: "Shopify", abbr: "S" },
  { name: "Plus Stores", abbr: "P+" },
  { name: "DTC Brands", abbr: "DTC" },
  { name: "Fashion", abbr: "F" },
  { name: "Beauty", abbr: "B" },
  { name: "Electronics", abbr: "E" },
];

export function TrustedBySection() {
  return (
    <Section className="py-12 md:py-16 border-y border-border/50 bg-muted/30">
      <p className="mb-10 text-center text-sm font-medium uppercase tracking-wider text-muted-foreground">
        Built for ambitious Shopify merchants
      </p>
      <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
        {logos.map((logo) => (
          <div
            key={logo.name}
            className="flex items-center gap-2 text-muted-foreground/70 transition-colors hover:text-muted-foreground"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border/50 bg-background text-xs font-bold">
              {logo.abbr}
            </div>
            <span className="text-sm font-medium hidden sm:inline">{logo.name}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}
