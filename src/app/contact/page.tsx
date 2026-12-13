import React from 'react';
import { ContactSection } from '@/components/ContactSection';
import { CostEstimatorForm } from '@/components/CostEstimatorForm';

export const metadata = {
  title: 'Contact Vennila Construction | Office & Advisory Desk',
  description: 'Contact Vennila Construction. Office location, hotline, WhatsApp advisory, business hours, and project consultation form.',
};

export default function ContactPage() {
  return (
    <main className="pt-20 sm:pt-24 lg:pt-28 pb-12 sm:pb-20 bg-cream-100 min-h-screen">
      <section className="bg-cream-50 py-12 sm:py-16 border-b border-cream-400">
        <div className="container-luxury px-4 sm:px-6 lg:px-8 text-center space-y-3 sm:space-y-4">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] sm:tracking-[0.25em] text-gold-400 block">
            CONTACT US
          </span>
          <h1 className="font-serif fluid-page-title font-bold text-charcoal-900">
            Let&apos;s Create Something Exceptional
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-charcoal-800/80 max-w-2xl mx-auto">
            Our engineering team is ready to discuss your plot location, space requirements, and construction timeline.
          </p>
        </div>
      </section>

      <ContactSection />
      <CostEstimatorForm />
    </main>
  );
}
