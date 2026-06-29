"use client";

import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { Section, SectionHeader } from "@/components/landing/section";

const testimonials = [
  {
    quote: "We reduced hours of admin work every week.",
    author: "Sarah Chen",
    role: "Founder, Lumina Skincare",
    rating: 5,
  },
  {
    quote: "Our SEO improved in just a few days.",
    author: "Marcus Webb",
    role: "Owner, Apex Outdoors",
    rating: 5,
  },
  {
    quote: "It feels like hiring an operations manager.",
    author: "Elena Rodriguez",
    role: "CEO, Verde Home",
    rating: 5,
  },
];

export function TestimonialsSection() {
  return (
    <Section>
      <SectionHeader
        badge="Testimonials"
        title="Loved by Shopify merchants"
        centered
      />

      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <motion.blockquote
            key={t.author}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass-card relative p-6"
          >
            <Quote className="absolute right-4 top-4 h-8 w-8 text-brand/20" />
            <div className="mb-4 flex gap-0.5">
              {Array.from({ length: t.rating }).map((_, j) => (
                <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-lg font-medium leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
            <footer className="mt-6 border-t border-border/50 pt-4">
              <cite className="not-italic">
                <p className="font-semibold">{t.author}</p>
                <p className="text-sm text-muted-foreground">{t.role}</p>
              </cite>
            </footer>
          </motion.blockquote>
        ))}
      </div>
    </Section>
  );
}
