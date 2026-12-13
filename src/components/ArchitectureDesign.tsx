'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles, TrendingUp } from 'lucide-react';

export const ArchitectureDesign: React.FC = () => {
  const principles = [
    {
      label: 'SMART PLANNING',
      title: 'Maximum Space Utilization',
      tagline: 'Every square foot matters.',
      desc: 'Thoughtfully planned floor layouts, natural lighting, ventilation, and efficient space utilization designed for modern Chennai homes.',
      icon: Compass,
    },
    {
      label: 'PREMIUM DESIGN',
      title: 'Modern Architecture',
      tagline: 'Designed to reflect your lifestyle.',
      desc: 'Elegant elevations, contemporary architecture, personalized interiors, and carefully selected materials that bring your dream home to life.',
      icon: Sparkles,
    },
    {
      label: 'LASTING QUALITY',
      title: 'Built for the Future',
      tagline: 'Strong today. Strong for generations.',
      desc: "Quality construction materials, structural planning, climate-conscious designs, and durable construction solutions suited to Chennai's environment.",
      icon: TrendingUp,
    },
  ];

  return (
    <section
      aria-label="Architecture and Home Design in Chennai"
      className="relative py-14 sm:py-20 lg:py-28 overflow-hidden border-t border-cream-400/60"
    >
      {/* Full-bleed Panoramic Villa Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/architecture-bg.jpg"
          alt="Modern architectural home design and luxury villa construction by Vennila Construction in Chennai, Tamil Nadu"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center lg:object-[center_right]"
          quality={95}
        />
        {/* Soft Mobile/Tablet Wash + Golden Sunset Gradient for Text Legibility */}
        <div className="lg:hidden absolute inset-0 bg-cream-50/75 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-cream-50/95 via-cream-50/75 to-transparent lg:w-[58%] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-cream-50/45 pointer-events-none" />
      </div>

      <div className="relative z-10 container-luxury px-4 sm:px-6 lg:px-8">
        {/* Top Content: Left-Aligned Architecture & Home Design */}
        <div className="max-w-2xl lg:max-w-2xl mb-10 sm:mb-14 lg:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4 sm:space-y-5 min-w-0"
          >
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] xs:tracking-[0.18em] sm:tracking-[0.25em] text-[#B88728] block">
              ARCHITECTURE &amp; HOME DESIGN IN CHENNAI
            </span>

            <h2 className="font-serif fluid-section-title font-bold text-charcoal-950 tracking-tight">
              SMART DESIGNS.<br />
              STRONG FOUNDATIONS.<br />
              BEAUTIFUL HOMES.
            </h2>

            <div className="w-16 h-1 bg-[#B88728] rounded-full" />

            <p className="text-sm sm:text-base text-charcoal-800 leading-relaxed font-normal pt-1 max-w-lg">
              Transform your dream into reality with Vennila Construction&apos;s architectural design and house construction services in Chennai. We combine modern architecture, intelligent space planning, quality construction, and personalized designs to create homes suited to your lifestyle, budget, and future.
            </p>

            <div className="pt-2 sm:pt-3">
              <Link
                href="/#consultation"
                className="inline-flex items-center justify-center space-x-2.5 min-h-[46px] bg-[#C59B3F] hover:bg-[#b08731] text-white font-bold uppercase tracking-wider text-xs px-6 sm:px-7 py-3.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 group w-full xs:w-auto"
              >
                <span>PLAN YOUR DREAM HOME</span>
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bottom Floating Cards Sitting Across the Reflecting Pool */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 items-stretch">
          {principles.map((p, idx) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: idx * 0.15, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -6, transition: { duration: 0.25 } }}
                className="bg-white/95 backdrop-blur-md p-5 md:p-6 lg:p-8 rounded-2xl border border-cream-300/80 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between gap-3 sm:gap-3.5 h-full group relative overflow-hidden min-w-0"
              >
                {/* Gold Top Accent Line on Hover */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gold-300 via-gold-400 to-gold-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="space-y-3 sm:space-y-3.5">
                  <div className="w-11 h-11 rounded-xl bg-cream-100/90 border border-gold-400/40 flex items-center justify-center group-hover:bg-[#C59B3F] group-hover:border-[#C59B3F] transition-colors duration-300 shadow-sm">
                    <Icon className="w-5 h-5 text-gold-600 group-hover:text-white transition-colors duration-300" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] uppercase font-bold tracking-widest text-[#B88728] block">
                      {p.label}
                    </span>
                    <h3 className="font-serif text-xl md:text-[19px] lg:text-2xl font-bold text-charcoal-950 group-hover:text-gold-600 transition-colors leading-snug">
                      {p.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-charcoal-900 italic">
                    &ldquo;{p.tagline}&rdquo;
                  </p>
                </div>

                <p className="text-xs sm:text-[13px] text-charcoal-700 leading-relaxed font-normal">
                  {p.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
