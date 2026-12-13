'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Menu, X, ArrowRight } from 'lucide-react';
import { COMPANY_INFO } from '@/data/companyData';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (pathname === '/') {
        const heroEl = document.getElementById('hero-sequence');
        if (heroEl) {
          const rect = heroEl.getBoundingClientRect();
          // Header becomes white only once the entire hero sequence is over and scrolled past
          setIsScrolled(rect.bottom <= 80);
        } else {
          setIsScrolled(window.scrollY > window.innerHeight * 2.5);
        }
      } else {
        setIsScrolled(window.scrollY > 40);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [pathname]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll and close on Escape when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Packages', href: '/packages' },
    { name: 'Gallery', href: '/gallery' },
    { name: 'Contact', href: '/contact' },
  ];

  const isHome = pathname === '/';
  const isTransparent = isHome && !isScrolled;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 pt-safe transition-all duration-500 ${
          isScrolled
            ? 'glass-header py-2 sm:py-2.5 lg:py-3 shadow-luxury'
            : isHome
            ? 'bg-transparent py-2.5 sm:py-3.5 lg:py-4 border-b border-white/10'
            : 'bg-cream-100/95 backdrop-blur-md py-2.5 sm:py-3.5 border-b border-cream-400/50'
        }`}
      >
        <div className="container-luxury px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2.5 sm:space-x-3 group min-w-0">
              <div className="relative w-9 h-9 xs:w-10 xs:h-10 sm:w-11 sm:h-11 lg:w-12 lg:h-12 overflow-hidden rounded-md border border-gold-400/40 shadow-sm bg-white p-0.5 sm:p-1 flex-shrink-0">
                <Image
                  src={COMPANY_INFO.logo}
                  alt={COMPANY_INFO.name}
                  width={48}
                  height={48}
                  className="object-contain w-full h-full transform group-hover:scale-105 transition-transform duration-300"
                  priority
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span
                  className={`font-serif font-bold text-base xs:text-lg sm:text-xl tracking-wider leading-tight transition-colors duration-300 truncate ${
                    isTransparent ? 'text-white' : 'text-charcoal-900'
                  }`}
                >
                  VENNILA
                </span>
                <span className="text-[9px] xs:text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.25em] text-gold-400 leading-tight truncate">
                  CONSTRUCTION
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-5 xl:space-x-8">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`relative whitespace-nowrap text-xs xl:text-sm uppercase tracking-wider font-medium py-1.5 transition-colors duration-300 ${
                      isActive
                        ? 'text-gold-400 font-semibold'
                        : isTransparent
                        ? 'text-white/90 hover:text-gold-300 drop-shadow-sm'
                        : 'text-charcoal-800 hover:text-gold-400'
                    }`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute -bottom-0.5 left-0 w-full h-[2px] bg-gold-400 rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Action Buttons */}
            <div className="hidden lg:flex items-center space-x-2.5 xl:space-x-3 flex-shrink-0">
              <a
                href={`tel:${COMPANY_INFO.phone.replace(/[^0-9+]/g, '')}`}
                className={`whitespace-nowrap inline-flex items-center space-x-1.5 xl:space-x-2 text-xs font-semibold px-3.5 xl:px-4 py-2.5 rounded-full transition-all duration-300 shadow-sm ${
                  isTransparent
                    ? 'bg-white text-charcoal-900 hover:bg-gold-400 hover:text-white'
                    : 'bg-white/80 hover:bg-white text-charcoal-900 border border-cream-400 hover:border-gold-400'
                }`}
              >
                <Phone className="w-3.5 h-3.5 text-gold-500 flex-shrink-0" />
                <span>Call Now</span>
              </a>

              <Link
                href="/#consultation"
                className="luxury-shimmer whitespace-nowrap inline-flex items-center space-x-1.5 xl:space-x-2 bg-charcoal-900/90 hover:bg-gold-500 text-white text-xs font-semibold uppercase tracking-wider px-4 xl:px-5 py-2.5 rounded-full shadow-md hover:shadow-luxury transition-all duration-300 transform hover:-translate-y-0.5 border border-white/20"
              >
                <span>Free Consultation</span>
                <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
              </Link>
            </div>

            {/* Mobile & Tablet Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 transition-colors flex-shrink-0 ${
                isTransparent ? 'text-white hover:text-gold-300' : 'text-charcoal-900 hover:text-gold-400'
              }`}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6 sm:w-7 sm:h-7" /> : <Menu className="w-6 h-6 sm:w-7 sm:h-7" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[60] h-[100dvh] w-full bg-cream-100/98 backdrop-blur-xl lg:hidden flex flex-col justify-between pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] px-5 sm:px-8 overflow-y-auto"
          >
            {/* Overlay Top Bar */}
            <div className="flex justify-between items-center pb-4 border-b border-cream-400">
              <div className="flex items-center space-x-2.5">
                <div className="relative w-9 h-9 overflow-hidden rounded-md border border-gold-400/40 bg-white p-0.5">
                  <Image
                    src={COMPANY_INFO.logo}
                    alt={COMPANY_INFO.name}
                    width={36}
                    height={36}
                    className="object-contain w-full h-full"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-serif font-bold text-base text-charcoal-900 tracking-wider leading-tight">
                    VENNILA
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-500 leading-tight">
                    CONSTRUCTION
                  </span>
                </div>
              </div>

              <button
                onClick={() => setMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-charcoal-900 hover:text-gold-500"
                aria-label="Close menu"
              >
                <X className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            </div>

            {/* Links */}
            <nav className="flex flex-col space-y-2 my-auto py-6">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`min-h-[52px] text-lg sm:text-2xl font-serif border-b border-cream-400/50 py-3 flex items-center justify-between transition-colors ${
                      isActive ? 'text-gold-500 font-bold' : 'text-charcoal-900 hover:text-gold-500'
                    }`}
                  >
                    <span>{link.name}</span>
                    <ArrowRight className="w-5 h-5 text-gold-400 opacity-75 flex-shrink-0" />
                  </Link>
                );
              })}
            </nav>

            {/* Drawer Actions */}
            <div className="pt-4 space-y-3">
              <Link
                href="/#consultation"
                onClick={() => setMobileMenuOpen(false)}
                className="luxury-shimmer w-full text-center flex items-center justify-center min-h-[48px] bg-gold-400 hover:bg-gold-500 text-white font-semibold uppercase tracking-wider py-3.5 px-4 rounded-full shadow-md text-xs sm:text-sm"
              >
                Get a Free Consultation
              </Link>

              <a
                href={`tel:${COMPANY_INFO.phone.replace(/[^0-9+]/g, '')}`}
                className="w-full text-center flex items-center justify-center space-x-2 min-h-[48px] border border-charcoal-900 text-charcoal-900 font-semibold py-3 px-4 rounded-full text-xs sm:text-sm"
              >
                <Phone className="w-4 h-4 text-gold-500 flex-shrink-0" />
                <span>Call Now: {COMPANY_INFO.phone}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
