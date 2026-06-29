"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Particles, GradientOrb } from "@/components/landing/particles";

export function InstallSection() {
  const [shop, setShop] = useState("");
  const [error, setError] = useState("");

  function handleInstall(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    let shopDomain = shop.trim().toLowerCase();
    if (!shopDomain) {
      setError("Please enter your Shopify store domain.");
      return;
    }

    if (!shopDomain.includes(".")) {
      shopDomain = `${shopDomain}.myshopify.com`;
    }

    if (!shopDomain.endsWith(".myshopify.com")) {
      setError("Enter a valid myshopify.com store domain.");
      return;
    }

    window.location.href = `/api/auth?shop=${encodeURIComponent(shopDomain)}`;
  }

  return (
    <section id="install" className="relative py-20 md:py-28">
      <GradientOrb />
      <Particles />

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Stop managing your store.
            <br />
            <span className="text-gradient-brand">Start growing it.</span>
          </h2>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
            Join Shopify merchants using AI Admin Copilot to save time, improve store health, and
            unlock growth every day.
          </p>

          <form onSubmit={handleInstall} className="mt-10 mx-auto max-w-md">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Store className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={shop}
                  onChange={(e) => setShop(e.target.value)}
                  placeholder="your-store.myshopify.com"
                  className="h-12 w-full rounded-xl border border-border bg-background/80 pl-10 pr-4 text-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-brand/50"
                  aria-label="Shopify store domain"
                />
              </div>
              <Button type="submit" size="lg" className="shrink-0">
                Install on Shopify
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
          </form>

          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button variant="secondary" size="lg" asChild>
              <a href="mailto:support@aiadmincopilot.com?subject=Book%20a%20Demo">
                <Calendar className="h-4 w-4" />
                Book a Demo
              </a>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
