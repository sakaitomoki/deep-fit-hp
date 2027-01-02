import { useEffect, useRef } from "react";
import SEO from "@/components/SEO";
import LineBookingSection from "@/components/LineBookingSection";
import { seoConfig } from "@/lib/gymConfig";
import Hero from "@/components/home/Hero";
import Campaign, { CampaignOffers } from "@/components/home/Campaign";
import Prices from "@/components/home/Prices";
import { Reassurance, Classes, Voices, FAQ, Store, InstagramBand, FirstVisit, FinalReserve } from "@/components/home/Sections";
import { TrialSlots } from "@/components/home/TrialSlots";
import "@/components/home/home.css";

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("tk-visible"); observer.unobserve(entry.target); }
      });
    }, { threshold: .08 });
    root.current?.querySelectorAll("[data-reveal]").forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return <>
    <SEO title={seoConfig.pages.home.title} description={seoConfig.pages.home.description} path="/" />
    <div className="tk-home" ref={root}>
      <Hero />
      <Campaign />
      <LineBookingSection />
      <TrialSlots />
      <FirstVisit />
      <CampaignOffers />
      <Reassurance />
      <Classes />
      <Voices />
      <Prices />
      <FAQ />
      <Store />
      <InstagramBand />
      <FinalReserve />
    </div>
  </>;
}
