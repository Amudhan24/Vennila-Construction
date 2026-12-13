import React from 'react';
import { HeroSection } from '@/components/HeroSection';
import { BrandIntro } from '@/components/BrandIntro';
import { ArchitectureDesign } from '@/components/ArchitectureDesign';
import { GallerySection } from '@/components/GallerySection';
import { CostEstimatorForm } from '@/components/CostEstimatorForm';
import { ContactSection } from '@/components/ContactSection';

export const metadata = {
  title: 'Construction Company in Chennai | Vennila Construction',
  description:
    'Vennila Construction offers house construction, luxury villas, turnkey building solutions, home renovation and interior design services in Chennai, Tamil Nadu.',
  keywords: [
    'Construction company in Chennai',
    'Builders in Chennai',
    'House construction in Chennai',
    'Residential construction Chennai',
    'Luxury villa construction Chennai',
    'Building contractors in Chennai',
    'Turnkey construction Chennai',
    'Home renovation Chennai',
    'Interior design Chennai',
    'Civil contractors in Chennai',
    'Construction services in Tamil Nadu',
    'Custom home builders in Chennai',
  ],
  openGraph: {
    title: 'Construction Company in Chennai | Vennila Construction',
    description:
      'Vennila Construction offers house construction, luxury villas, turnkey building solutions, home renovation and interior design services in Chennai, Tamil Nadu.',
    url: 'https://www.vennilaconstruction.com',
    siteName: 'Vennila Construction',
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: '/Logo.jpg',
        alt: 'Vennila Construction - Construction Company in Chennai',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Construction Company in Chennai | Vennila Construction',
    description:
      'Vennila Construction offers house construction, luxury villas, turnkey building solutions, home renovation and interior design services in Chennai, Tamil Nadu.',
    images: ['/Logo.jpg'],
  },
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-cream-100">
      {/* 2. Premium Hero */}
      <HeroSection />

      {/* 3. Brand Introduction */}
      <BrandIntro />

      {/* 12. Architecture & Design */}
      <ArchitectureDesign />

      {/* 15. Gallery */}
      <GallerySection />

      {/* 17. Consultation / Lead Form */}
      <CostEstimatorForm />

      {/* 18. Contact */}
      <ContactSection />
    </main>
  );
}
