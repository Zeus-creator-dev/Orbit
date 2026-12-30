import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";
import {
  HowItWorksSection,
  WorldSection,
  PrivacySection,
  FinalCtaSection,
  LandingFooter,
} from "@/app/components/landing/sections";

/**
 * Orbit landing page. A dark, cinematic hero with a continuously-spinning
 * interactive 3D globe as the centrepiece, followed by the motion-designed
 * product sections on the light design system. Everything degrades gracefully
 * (reduced motion, WebGL failure) and the globe is lazy-loaded.
 */
export default function HomePage() {
  return (
    <>
      <Nav />
      <Hero />
      <div className="w-full bg-background text-foreground">
        <HowItWorksSection />
        <WorldSection />
        <PrivacySection />
        <FinalCtaSection />
      </div>
      <LandingFooter />
    </>
  );
}
