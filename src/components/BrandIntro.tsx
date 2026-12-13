'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export const BrandIntro: React.FC = () => {
  return (
    <section
      aria-label="About Vennila Construction in Chennai"
      className="relative py-12 sm:py-20 lg:py-28 min-h-[420px] sm:min-h-[520px] lg:min-h-[620px] flex items-center overflow-hidden border-y border-cream-400/60"
    >
      {/* Full-bleed Panoramic Background Composition */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/brand-intro-bg.jpg"
          alt="Luxury villa and residential house construction with architectural blueprint by Vennila Construction, building contractors in Chennai, Tamil Nadu"
          fill
          priority
          sizes="100vw"
          className="object-cover object-left lg:object-center"
          quality={95}
        />
        {/* Soft Mobile & Tablet Legibility Wash (hidden on desktop so pristine background shines) */}
        <div className="lg:hidden absolute inset-0 bg-gradient-to-b from-cream-50/90 via-white/85 to-cream-50/92 backdrop-blur-[1px] pointer-events-none" />
      </div>

      <div className="relative z-10 container-luxury px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Space (empty on desktop to showcase the illuminated villa and reflective driveway) */}
          <div className="hidden lg:block lg:col-span-6" />

          {/* Right Column: Editorial Text with Gold Accent Line */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 w-full min-w-0 space-y-5 sm:space-y-6 max-w-xl mx-auto lg:mx-0 lg:ml-auto"
          >
            {/* Header with Vertical Gold Line */}
            <div className="flex items-stretch space-x-3.5 sm:space-x-5">
              {/* Thin Vertical Gold Accent Bar */}
              <div className="w-[3px] bg-[#B88728] rounded-full flex-shrink-0 my-0.5" />

              <div className="space-y-1.5 sm:space-y-2 min-w-0">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] xs:tracking-[0.18em] sm:tracking-[0.25em] text-[#B88728] block">
                  ABOUT VENNILA CONSTRUCTION
                </span>

                <h2 className="font-serif fluid-section-title font-bold text-charcoal-950 tracking-tight">
                  Building Chennai&apos;s Future.<br />
                  <span className="font-serif italic font-normal text-[#B88728]">
                    Creating Homes for Generations.
                  </span>
                </h2>
              </div>
            </div>

            {/* Paragraph Text */}
            <div className="space-y-3.5 sm:space-y-4 text-charcoal-800 text-sm sm:text-[15px] leading-relaxed font-normal pl-0 sm:pl-7">
              <p>
                Vennila Construction is a dedicated construction company in Chennai, Tamil Nadu, specializing in residential buildings, luxury villas, commercial spaces, home renovation, and turnkey construction solutions. We combine modern architectural design, quality materials, and skilled craftsmanship to create spaces that reflect your lifestyle and vision.
              </p>
              <p>
                From architectural planning and budget estimation to construction, interior finishing, and final handover, our team manages every stage with a focus on quality, transparency, and attention to detail. We are committed to delivering functional, beautiful, and lasting spaces across Chennai.
              </p>
            </div>

            {/* Call To Action Button */}
            <div className="pt-1 sm:pt-2 pl-0 sm:pl-7">
              <Link
                href="/about"
                className="inline-flex items-center justify-center space-x-2.5 min-h-[46px] bg-[#1C1E21] hover:bg-[#2C2F33] text-white font-bold uppercase tracking-wider text-xs px-6 sm:px-7 py-3.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 group w-full xs:w-auto"
              >
                <span>KNOW MORE ABOUT US</span>
                <ArrowRight className="w-4 h-4 text-[#C59B3F] group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
