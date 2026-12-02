"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "./(home)/components/site/Header";
import { Hero } from "./(home)/components/marketing/Hero";
import { AiSection, CrmSection, FaqSection, FinalCta, IndustriesSection, IpdSection, OutcomesSection, PlatformSection, PricingSection, ProductGrid, ShowcaseSection, TestimonialsSection, TrustSection, WhySection, WorkflowSection } from "./(home)/components/marketing/section";
import { Footer } from "./(home)/components/site/Footer";

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = 4;
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  const loginUrl = `${currentUrl}login`;


  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((previousSlide) => (previousSlide + 1) % totalSlides);
    }, 5000);

    return () => clearInterval(interval);
  }, [totalSlides]);

  const products = [
    {
      title: "HIS",
      description:
        "A robust hospital information system designed to manage appointments, OPD workflows, invoicing, and patient operations with a scalable backend foundation.",
      platformUrl: loginUrl,
      detailsUrl: "his-details.html",
    },
    {
      title: "EVE",
      description:
        "A smart digital healthcare platform enabling seamless consultations, appointments, and patient-provider interactions in one unified system.",
      platformUrl: "https://eveapp.ai/",
      detailsUrl: "eve-details.html",
    },
    {
      title: "REVIVE",
      description:
        "A comprehensive healthcare service platform connecting patients, doctors, nurses, and clinics with seamless bookings, tracking, and care management.",
      platformUrl: "https://reviveapp.ai/",
      detailsUrl: "revive-details.html",
    },
    {
      title: "AI Dashboard",
      description:
        "An intelligent analytics and AI-powered dashboard for product insights, call intelligence, CRM performance, and data-driven business decision making.",
      platformUrl: "https://newyou.ziax.ai/login",
      detailsUrl: "ai-dashboard-details.html",
    },
    {
      title: "Thabir",
      description:
        "An AI-powered monitoring and detection platform for workspace safety, task compliance, and real-time visual evidence management.",
      platformUrl: "https://test.thabir.ai/login",
      detailsUrl: "thabir-details.html",
    },
    {
      title: "AI Diagnostics",
      description:
        "State-of-the-art diagnostic system that assists healthcare professionals with accurate disease detection, treatment recommendations, and patient analysis.",
      platformUrl:
        "https://www.figma.com/proto/NNBTE68GAlqSejfzzL9RSk/Faima-AI-Diagnostics?page-id=0%3A1&node-id=534-1194&viewport=241%2C48%2C0.05&t=xyz123&scaling=scale-down&starting-point-node-id=534%3A1194&show-proto-sidebar=1",
      detailsUrl: "#",
    },
  ];

  const readMore = (product) => {
    const productData = products.find((p) => p.title === product);
    if (productData && productData.detailsUrl !== "#") {
      window.location.href = productData.detailsUrl;
    } else {
      alert(`Opening detailed information about ${product}...`);
    }
  };

  const handleSmoothScroll = (e, href) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  };

  return (
    <div className="font-sora bg-dark text-light overflow-x-hidden">
      <Header />
      <Hero />
      <TrustSection />
      <PlatformSection />
      <ProductGrid />
      <ShowcaseSection />
      <CrmSection />
       <IpdSection />
       <AiSection />
       <WorkflowSection />
       <IndustriesSection />
       <WhySection />
       <OutcomesSection />
      <TestimonialsSection />
      <PricingSection />
      <FaqSection />
      <FinalCta />
      <Footer />
    </div>
  );
}
