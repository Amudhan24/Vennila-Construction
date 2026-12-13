'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryPhoto } from '@/data/companyData';

interface LightboxProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Lightbox: React.FC<LightboxProps> = ({
  photos,
  activeIndex,
  onClose,
  onPrev,
  onNext,
}) => {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, onClose, onPrev, onNext]);

  if (activeIndex === null || !photos[activeIndex]) return null;

  const currentPhoto = photos[activeIndex];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal-950/95 backdrop-blur-md p-3 sm:p-6">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-3 right-3 sm:top-6 sm:right-6 z-50 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-charcoal-900 text-white flex items-center justify-center hover:bg-gold-400 transition-colors border border-gold-400/40"
        aria-label="Close image lightbox"
      >
        <X className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Prev Button */}
      <button
        onClick={onPrev}
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-charcoal-900/85 text-white flex items-center justify-center hover:bg-gold-400 transition-colors border border-gold-400/40"
        aria-label="Previous image"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Next Button */}
      <button
        onClick={onNext}
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-charcoal-900/85 text-white flex items-center justify-center hover:bg-gold-400 transition-colors border border-gold-400/40"
        aria-label="Next image"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Main Image View */}
      <div className="relative max-w-5xl max-h-[88dvh] w-full flex flex-col items-center justify-center px-8 sm:px-14">
        <div className="relative w-full h-[55dvh] sm:h-[70dvh] rounded-lg overflow-hidden border border-gold-400/30">
          <Image
            src={currentPhoto.url}
            alt={currentPhoto.title}
            fill
            sizes="(max-width: 768px) 90vw, 1024px"
            className="object-contain"
            priority
          />
        </div>

        {/* Caption */}
        <div className="mt-3 sm:mt-4 text-center text-white space-y-1 px-2">
          <span className="text-[11px] sm:text-xs uppercase font-semibold text-gold-400 tracking-widest block">
            {currentPhoto.category} &bull; Image {activeIndex + 1} of {photos.length}
          </span>
          <h3 className="font-serif text-sm sm:text-lg font-bold text-cream-100">
            {currentPhoto.title}
          </h3>
        </div>
      </div>
    </div>
  );
};
