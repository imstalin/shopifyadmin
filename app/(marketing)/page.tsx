import { redirect } from "next/navigation";
import { LandingHeader } from "@/components/landing/header";
import { HeroSection } from "@/components/landing/hero";
import { TrustedBySection } from "@/components/landing/trusted-by";
import { ProblemSection } from "@/components/landing/problem";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { StoreHealthSection } from "@/components/landing/store-health";
import { FeaturesSection } from "@/components/landing/features";
import { AutomationTimelineSection } from "@/components/landing/timeline";
import { StatsSection } from "@/components/landing/stats";
import { PricingSection } from "@/components/landing/pricing";
import { TestimonialsSection } from "@/components/landing/testimonials";
import { FAQSection } from "@/components/landing/faq";
import { InstallSection } from "@/components/landing/install";
import { LandingFooter } from "@/components/landing/footer";

export default function HomePage({
  searchParams,
}: {
  searchParams: { shop?: string; host?: string; error?: string };
}) {
  const isMock = process.env.MOCK_MODE === "true";
  const shop = searchParams.shop;
  const host = searchParams.host;

  if (isMock) {
    const qs = host ? `?shop=${shop || "demo-store.myshopify.com"}&host=${host}` : `?shop=${shop || "demo-store.myshopify.com"}`;
    redirect(`/dashboard${qs}`);
  }

  if (shop) {
    redirect(`/api/auth?shop=${shop}${host ? `&host=${host}` : ""}`);
  }

  return (
    <main className="relative overflow-x-hidden">
      <LandingHeader />
      <HeroSection />
      <TrustedBySection />
      <ProblemSection />
      <HowItWorksSection />
      <StoreHealthSection />
      <FeaturesSection />
      <AutomationTimelineSection />
      <StatsSection />
      <PricingSection />
      <TestimonialsSection />
      <FAQSection />
      <InstallSection />
      <LandingFooter />
    </main>
  );
}
