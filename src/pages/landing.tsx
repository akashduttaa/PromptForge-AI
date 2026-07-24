import { useEffect } from 'react';
import { Navbar } from '../components/layout/navbar';
import { Footer } from '../components/layout/footer';
import { AnimatedBackground } from '../components/ui/animated-bg';
import { HeroSection } from '../components/landing/hero';
import { FeaturesSection } from '../components/landing/features';
import { HowItWorksSection } from '../components/landing/how-it-works';
import { TestimonialsSection } from '../components/landing/testimonials';
import { PricingSection } from '../components/landing/pricing';
import { FAQSection } from '../components/landing/faq';
import { CTASection } from '../components/landing/cta';

export function LandingPage() {
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    }
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AnimatedBackground />
      <Navbar transparent />
      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <PricingSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
