'use client';

import React, { useState } from 'react';
import { Plus, Minus, HelpCircle } from 'lucide-react';
import { FAQS_DATA } from '@/data/companyData';

export const FAQSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQS_DATA[0].id);

  const toggleFAQ = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section id="faqs" className="py-14 sm:py-20 lg:py-24 bg-cream-50 relative border-t border-cream-400/60 overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5 sm:space-y-3 mb-10 sm:mb-14 lg:mb-16">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] sm:tracking-[0.25em] text-gold-400 block">
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="font-serif fluid-section-title font-bold text-charcoal-900">
            Clear Answers to Your Construction Questions
          </h2>
          <p className="text-sm sm:text-base text-charcoal-800/80">
            Everything you need to know about starting your project, contracts, material customization, and timelines.
          </p>
          <div className="w-20 h-1 bg-gold-gradient mx-auto rounded-full mt-4" />
        </div>

        {/* Accordion Container */}
        <div className="space-y-3.5 sm:space-y-4">
          {FAQS_DATA.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white rounded-xl border border-cream-400 overflow-hidden shadow-sm transition-all duration-300"
              >
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className="w-full p-4 sm:p-6 min-h-[56px] text-left flex items-center justify-between space-x-3 sm:space-x-4 hover:bg-cream-50 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif text-sm sm:text-base lg:text-lg font-bold text-charcoal-900 pr-2">
                    {faq.question}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                      isOpen
                        ? 'bg-gold-400 text-white'
                        : 'bg-cream-100 text-charcoal-800 border border-cream-400'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-3 text-xs sm:text-sm text-charcoal-800/90 leading-relaxed font-normal border-t border-cream-200">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Quick Help Note */}
        <div className="mt-10 sm:mt-12 text-center text-xs text-charcoal-800/80 space-y-2">
          <p>Have a question not covered here?</p>
          <a
            href="#consultation"
            className="inline-flex items-center space-x-2 min-h-[40px] text-gold-500 font-semibold uppercase tracking-wider hover:underline"
          >
            <HelpCircle className="w-4 h-4 flex-shrink-0" />
            <span>Speak directly with our engineering advisory team</span>
          </a>
        </div>
      </div>
    </section>
  );
};
