'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Award, ChevronDown } from 'lucide-react';

const TOTAL_FRAMES = 134;
const IMAGE_WIDTH = 1280;
const IMAGE_HEIGHT = 720;

const getFrameUrl = (index: number): string => {
  const safeIndex = Math.min(TOTAL_FRAMES - 1, Math.max(0, index));
  const pad = safeIndex.toString().padStart(3, '0');
  return `/Image sequence 2/watermark-removed-gemini_generated_video_eef1afcb${pad}.png`;
};

export const HeroSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const currentFrameRef = useRef<number>(0);
  const targetFrameRef = useRef<number>(0);
  const isRenderingRef = useRef<boolean>(false);
  const lastDrawnFrameRef = useRef<number>(-1);
  const lastProgressRef = useRef<number>(0);

  const [isFirstFrameLoaded, setIsFirstFrameLoaded] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isPortraitStage, setIsPortraitStage] = useState<boolean>(false);
  const [isShortLandscape, setIsShortLandscape] = useState<boolean>(false);
  const [isCompactMobile, setIsCompactMobile] = useState<boolean>(false);

  // Evaluate viewport layout mode (portrait stage vs full-bleed landscape/desktop)
  const evaluateViewportMode = useCallback(() => {
    if (typeof window === 'undefined') return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const aspect = vw / Math.max(1, vh);
    setIsPortraitStage(vw < 1024 && aspect < 1.35);
    setIsShortLandscape(vh <= 520 && aspect >= 1.35);
    setIsCompactMobile(vh <= 640 && vw < 640);
  }, []);

  // Draw a specific 1280x720 frame to canvas with device-specific aspect-preserving fitting
  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Find requested image or fallback to the closest loaded frame to avoid flickering
    let img = imagesRef.current[frameIndex];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        const prev = imagesRef.current[frameIndex - offset];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev;
          break;
        }
        const next = imagesRef.current[frameIndex + offset];
        if (next && next.complete && next.naturalWidth > 0) {
          img = next;
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    if (cw <= 0 || ch <= 0) return;

    const canvasAspect = cw / ch;

    ctx.clearRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (canvasAspect >= 1.45) {
      // Desktop & wide landscape: full-bleed cover, biased slightly upward so sky branding stays intact
      const scale = Math.max(cw / IMAGE_WIDTH, ch / IMAGE_HEIGHT);
      const sw = Math.round(IMAGE_WIDTH * scale);
      const sh = Math.round(IMAGE_HEIGHT * scale);
      const sx = Math.round((cw - sw) / 2);
      const sy = sh > ch ? Math.round((ch - sh) * 0.28) : Math.round((ch - sh) / 2);

      ctx.drawImage(img, 0, 0, IMAGE_WIDTH, IMAGE_HEIGHT, sx, sy, sw, sh);
    } else if (canvasAspect >= 1.15) {
      // Near-square / tablet landscape (e.g. 1024x768): fit-width to show full building & branding
      const bgScale = Math.max(cw / IMAGE_WIDTH, ch / IMAGE_HEIGHT);
      const bgW = Math.round(IMAGE_WIDTH * bgScale);
      const bgH = Math.round(IMAGE_HEIGHT * bgScale);
      const bgX = Math.round((cw - bgW) / 2);
      const bgY = Math.round((ch - bgH) / 2);

      ctx.save();
      ctx.filter = 'blur(26px) brightness(0.38)';
      ctx.drawImage(img, 0, 0, IMAGE_WIDTH, IMAGE_HEIGHT, bgX, bgY, bgW, bgH);
      ctx.restore();

      const scale = cw / IMAGE_WIDTH;
      const sw = cw;
      const sh = Math.round(IMAGE_HEIGHT * scale);
      const topSafe = Math.round((window.innerWidth >= 1024 ? 64 : 56) * (cw / Math.max(1, canvas.clientWidth)));
      const sy = Math.min(Math.max(0, Math.round((ch - sh) * 0.32)), topSafe);

      ctx.drawImage(img, 0, 0, IMAGE_WIDTH, IMAGE_HEIGHT, 0, sy, sw, sh);

      // Smooth bottom feather into dark charcoal hero stage
      const featherGrad = ctx.createLinearGradient(0, sy + sh * 0.78, 0, sy + sh + 4);
      featherGrad.addColorStop(0, 'rgba(15, 15, 15, 0)');
      featherGrad.addColorStop(1, 'rgba(15, 15, 15, 0.94)');
      ctx.fillStyle = featherGrad;
      ctx.fillRect(0, sy + sh * 0.78, cw, sh * 0.22 + 8);
    } else {
      // Portrait / dedicated 16:9 stage: exact contain so 100% of building and sky branding remain uncropped
      const scale = Math.min(cw / IMAGE_WIDTH, ch / IMAGE_HEIGHT);
      const sw = Math.round(IMAGE_WIDTH * scale);
      const sh = Math.round(IMAGE_HEIGHT * scale);
      const sx = Math.round((cw - sw) / 2);
      const sy = Math.round((ch - sh) / 2);

      ctx.drawImage(img, 0, 0, IMAGE_WIDTH, IMAGE_HEIGHT, sx, sy, sw, sh);
    }

    lastDrawnFrameRef.current = frameIndex;
    currentFrameRef.current = frameIndex;
  }, []);

  // Resize canvas to match display size with Device Pixel Ratio support
  const resizeCanvas = useCallback(() => {
    evaluateViewportMode();

    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;
    if (displayWidth === 0 || displayHeight === 0) return;

    const targetWidth = Math.round(displayWidth * dpr);
    const targetHeight = Math.round(displayHeight * dpr);

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    drawFrame(currentFrameRef.current);
  }, [drawFrame, evaluateViewportMode]);

  // Load a single frame by index
  const loadFrame = useCallback((index: number): Promise<HTMLImageElement> => {
    return new Promise((resolve) => {
      if (imagesRef.current[index] && imagesRef.current[index]?.complete) {
        resolve(imagesRef.current[index]!);
        return;
      }

      const img = new Image();
      img.src = getFrameUrl(index);
      img.onload = () => {
        imagesRef.current[index] = img;
        if (index === 0) {
          setIsFirstFrameLoaded(true);
          drawFrame(0);
        } else if (targetFrameRef.current === index) {
          drawFrame(index);
        }
        resolve(img);
      };
      img.onerror = () => {
        resolve(img);
      };
    });
  }, [drawFrame]);

  // Preloading strategy:
  // 1. Immediately load frame 0 for instant display
  // 2. Load initial burst (frames 1-20)
  // 3. Progressively load remainder in batches during idle
  useEffect(() => {
    let isCancelled = false;

    loadFrame(0).then(() => {
      if (isCancelled) return;
      resizeCanvas();

      const initialBatch = Array.from({ length: 20 }, (_, i) => i + 1);
      Promise.all(initialBatch.map((idx) => loadFrame(idx))).then(() => {
        if (isCancelled) return;

        let nextIndex = 21;
        const loadNextChunk = () => {
          if (isCancelled || nextIndex >= TOTAL_FRAMES) return;
          const chunk = [];
          for (let i = 0; i < 8 && nextIndex < TOTAL_FRAMES; i++, nextIndex++) {
            chunk.push(nextIndex);
          }
          Promise.all(chunk.map((idx) => loadFrame(idx))).then(() => {
            if (!isCancelled && nextIndex < TOTAL_FRAMES) {
              if (typeof window.requestIdleCallback === 'function') {
                window.requestIdleCallback(loadNextChunk);
              } else {
                setTimeout(loadNextChunk, 40);
              }
            }
          });
        };

        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(loadNextChunk);
        } else {
          setTimeout(loadNextChunk, 40);
        }
      });
    });

    return () => {
      isCancelled = true;
    };
  }, [loadFrame, resizeCanvas]);

  // ResizeObserver + Window resize / orientationchange listeners
  useEffect(() => {
    resizeCanvas();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && stageRef.current) {
      ro = new ResizeObserver(() => {
        resizeCanvas();
      });
      ro.observe(stageRef.current);
    }

    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('orientationchange', resizeCanvas, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('orientationchange', resizeCanvas);
    };
  }, [resizeCanvas]);

  // Ensure canvas resizes and redraws immediately after layout stage switches
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      resizeCanvas();
    });
    return () => cancelAnimationFrame(rafId);
  }, [isPortraitStage, isShortLandscape, isCompactMobile, resizeCanvas]);

  // Smooth frame renderer loop driven by scroll
  const renderLoop = useCallback(() => {
    if (!isRenderingRef.current) return;

    const current = currentFrameRef.current;
    const target = targetFrameRef.current;

    if (current !== target) {
      drawFrame(target);
    }

    isRenderingRef.current = false;
  }, [drawFrame]);

  // Scroll listener mapping sticky container progress to frame sequence
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const maxScroll = rect.height - window.innerHeight;

      if (maxScroll <= 0) return;

      const progress = Math.min(1, Math.max(0, -rect.top / maxScroll));
      if (Math.abs(progress - lastProgressRef.current) > 0.001 || progress === 0 || progress === 1) {
        lastProgressRef.current = progress;
        setScrollProgress(progress);
      }

      const targetIndex = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(progress * (TOTAL_FRAMES - 1))));
      targetFrameRef.current = targetIndex;

      if (!imagesRef.current[targetIndex]) {
        loadFrame(targetIndex);
      }

      if (!isRenderingRef.current) {
        isRenderingRef.current = true;
        requestAnimationFrame(renderLoop);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [loadFrame, renderLoop]);

  // Calculate UI text opacity based on scroll progress
  const heroUiOpacity = Math.max(0, Math.min(1, 1 - scrollProgress * 3.2));
  const pointerEvents = heroUiOpacity > 0.05 ? 'auto' : 'none';

  return (
    <div
      ref={containerRef}
      id="hero-sequence"
      className="relative w-full h-[200svh] sm:h-[220svh] md:h-[240svh] lg:h-[310vh] bg-charcoal-950"
    >
      {/* Sticky full-viewport pinned container using svh/dvh */}
      <div
        className={`sticky top-0 min-h-[100svh] h-[100dvh] w-full overflow-hidden select-none bg-charcoal-950 flex flex-col ${
          isPortraitStage
            ? isCompactMobile
              ? 'justify-center gap-1.5 pt-14 pb-[calc(3.75rem+env(safe-area-inset-bottom,0px))]'
              : 'justify-center gap-3 xs:gap-5 sm:gap-7 pt-14 xs:pt-16 sm:pt-20 pb-[calc(4rem+env(safe-area-inset-bottom,0px))] sm:pb-[calc(5rem+env(safe-area-inset-bottom,0px))]'
            : 'justify-between'
        }`}
      >
        {/* Ambient blurred sunset backdrop for portrait screens so edges glow seamlessly */}
        {isPortraitStage && (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getFrameUrl(0)}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover opacity-35 blur-2xl scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-charcoal-950/75 via-charcoal-950/55 to-charcoal-950/95" />
          </div>
        )}

        {/* Top Spacer for Fixed Navigation Header (Desktop & Landscape) */}
        {!isPortraitStage && (
          <div className={`relative z-20 ${isShortLandscape ? 'pt-14' : 'pt-20 lg:pt-24'}`} />
        )}

        {/* Visual Sequence Stage: aspect-video on portrait (100% uncropped), full-bleed on desktop/landscape */}
        <div
          ref={stageRef}
          className={
            isPortraitStage
              ? isCompactMobile
                ? 'relative z-10 w-full max-w-3xl mx-auto aspect-video max-h-[34svh] flex-shrink-0 overflow-hidden'
                : 'relative z-10 w-full max-w-3xl mx-auto aspect-video max-h-[44svh] flex-shrink-0 overflow-hidden'
              : 'absolute inset-0 w-full h-full z-0 overflow-hidden'
          }
        >
          {/* Instant Frame 0 fallback image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getFrameUrl(0)}
            alt="Vennila Construction - Luxury Residential and Villa Construction Company in Chennai, Tamil Nadu"
            className={`absolute inset-0 w-full h-full pointer-events-none z-0 transition-opacity duration-300 ${
              isPortraitStage
                ? 'object-contain'
                : 'portrait:object-contain landscape:object-cover landscape:object-[center_30%]'
            } ${isFirstFrameLoaded ? 'opacity-0' : 'opacity-100'}`}
          />

          {/* High-Performance DPR-aware Canvas Renderer */}
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Vennila Construction architectural showcase of luxury residential villa and turnkey house construction in Chennai"
            className="absolute inset-0 w-full h-full block z-0"
          />

          {/* Soft feather edge gradients on portrait stage for seamless integration */}
          {isPortraitStage && (
            <>
              <div className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-charcoal-950/60 to-transparent pointer-events-none z-10" />
              <div className="absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-charcoal-950/95 via-charcoal-950/40 to-transparent pointer-events-none z-10" />
            </>
          )}
        </div>

        {/* Top soft gradient for transparent Navbar legibility (Desktop / Landscape) */}
        {!isPortraitStage && (
          <div className="absolute inset-x-0 top-0 h-28 sm:h-36 lg:h-40 bg-gradient-to-b from-charcoal-950/85 via-charcoal-950/35 to-transparent z-10 pointer-events-none" />
        )}

        {/* Bottom soft gradient (Desktop / Landscape, fades out as animation plays) */}
        {!isPortraitStage && (
          <div
            className="absolute inset-x-0 bottom-0 h-[58%] sm:h-[54%] bg-gradient-to-t from-charcoal-950/95 via-charcoal-950/55 to-transparent z-10 pointer-events-none transition-opacity duration-300"
            style={{ opacity: heroUiOpacity }}
          />
        )}

        {/* Scroll Progress Indicator visible on Portrait while text fades */}
        {isPortraitStage && heroUiOpacity <= 0.15 && (
          <div className="relative z-20 w-full max-w-xs mx-auto px-6 py-2 text-center space-y-2 pointer-events-none">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-gold-300 font-semibold">
              <span>Architectural Showcase</span>
              <span>{Math.round(scrollProgress * 100)}%</span>
            </div>
            <div className="w-full h-1 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-gold-400 rounded-full transition-all duration-150"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Hero Interactive UI Layer */}
        <div
          className={`relative z-20 container-luxury px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
            isPortraitStage
              ? isCompactMobile
                ? 'py-0.5'
                : 'py-1 sm:py-2'
              : isShortLandscape
              ? 'pb-[68px] lg:pb-6 pt-2'
              : 'pb-7 lg:pb-10 xl:pb-12'
          }`}
          style={{
            opacity: heroUiOpacity,
            transform: `translateY(${(1 - heroUiOpacity) * -16}px)`,
            pointerEvents: pointerEvents as React.CSSProperties['pointerEvents'],
          }}
        >
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 items-end ${
              isShortLandscape
                ? 'gap-2'
                : isCompactMobile
                ? 'gap-2'
                : 'gap-3.5 xs:gap-4 sm:gap-6 lg:gap-8'
            }`}
          >
            {/* Left Column: Headlines & Actions */}
            <div
              className={`lg:col-span-8 text-left ${
                isShortLandscape
                  ? 'space-y-1.5'
                  : isCompactMobile
                  ? 'space-y-1.5'
                  : 'space-y-2.5 xs:space-y-3 sm:space-y-4 lg:space-y-5'
              }`}
            >
              {/* Brand Pill */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
                className={`inline-flex items-center space-x-2 bg-charcoal-900/80 backdrop-blur-md px-2.5 xs:px-4 py-1 xs:py-1.5 rounded-full border border-white/20 shadow-lg max-w-full ${
                  isShortLandscape ? 'hidden' : ''
                }`}
              >
                <span className="w-1.5 h-1.5 xs:w-2 xs:h-2 rounded-full bg-gold-400 animate-pulse flex-shrink-0" />
                <span className="text-[8.5px] xs:text-[9.5px] sm:text-xs uppercase tracking-[0.05em] xs:tracking-[0.11em] sm:tracking-[0.2em] font-semibold text-white/95 whitespace-nowrap">
                  CHENNAI&apos;S TRUSTED CONSTRUCTION COMPANY
                </span>
              </motion.div>

              {/* Main Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className={`font-sans font-semibold text-white tracking-tight drop-shadow-2xl max-w-3xl ${
                  isShortLandscape
                    ? 'text-base sm:text-lg leading-[1.14]'
                    : isCompactMobile
                    ? 'text-[18.5px] leading-[1.14]'
                    : 'fluid-hero-title'
                }`}
              >
                Building Your Dream Home in Chennai{' '}
                <span className="block mt-0.5 sm:mt-1 font-serif italic text-gold-300 drop-shadow">
                  With Quality, Trust &amp; Excellence.
                </span>
              </motion.h1>

              {/* Supporting Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className={`text-cream-100/90 font-normal leading-snug sm:leading-relaxed max-w-2xl drop-shadow ${
                  isShortLandscape || isCompactMobile
                    ? 'hidden'
                    : 'text-xs xs:text-[13px] sm:text-sm md:text-base'
                }`}
              >
                Vennila Construction is a trusted construction company in Chennai, Tamil Nadu, specializing in residential construction, luxury villas, turnkey house construction, home renovation, and interior design. From architectural planning to final handover, we bring your dream home to life.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className={`flex flex-wrap items-center gap-2 xs:gap-2.5 sm:gap-4 ${
                  isShortLandscape || isCompactMobile ? 'pt-0.5' : 'pt-1 sm:pt-2'
                }`}
              >
                <Link
                  href="/#consultation"
                  className={`luxury-shimmer inline-flex items-center justify-center space-x-2 sm:space-x-3 bg-gold-400 hover:bg-gold-500 text-white font-semibold uppercase tracking-wider rounded-xl shadow-luxury hover:shadow-luxury-hover transition-all duration-300 transform hover:-translate-y-0.5 group ${
                    isCompactMobile
                      ? 'text-[9.5px] px-3 py-1.5 min-h-[34px]'
                      : 'text-[10.5px] xs:text-[11px] sm:text-xs md:text-sm px-4 xs:px-4.5 sm:px-6 lg:px-7 py-2.5 xs:py-3 sm:py-3.5 min-h-[42px] sm:min-h-[48px]'
                  }`}
                >
                  <span>GET FREE CONSULTATION</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white group-hover:translate-x-1.5 transition-transform duration-300" />
                </Link>

                <Link
                  href="/gallery"
                  className={`inline-flex items-center justify-center space-x-2 bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/25 hover:border-gold-400/50 font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 shadow-md transform hover:-translate-y-0.5 ${
                    isCompactMobile
                      ? 'text-[9.5px] px-3 py-1.5 min-h-[34px]'
                      : 'text-[10.5px] xs:text-[11px] sm:text-xs md:text-sm px-4 xs:px-4.5 sm:px-6 py-2.5 xs:py-3 sm:py-3.5 min-h-[42px] sm:min-h-[48px]'
                  }`}
                >
                  <span>EXPLORE OUR PROJECTS</span>
                </Link>
              </motion.div>
            </div>

            {/* Right Column: Trust Indicators (clearance for desktop floating WhatsApp/Call buttons) */}
            <div
              className={`lg:col-span-4 flex flex-col items-start lg:items-end lg:pr-16 2xl:pr-0 space-y-2 sm:space-y-3 ${
                isShortLandscape ? 'hidden' : ''
              }`}
            >
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={`w-full sm:w-auto lg:min-w-[240px] grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-3 bg-charcoal-900/85 backdrop-blur-md rounded-2xl border border-white/15 shadow-2xl ${
                  isCompactMobile ? 'p-2' : 'p-3 xs:p-3.5 sm:p-4 lg:p-5'
                }`}
              >
                <div className="flex items-center space-x-2 sm:space-x-3 text-left group min-w-0">
                  <div className="w-7 h-7 xs:w-8 xs:h-8 sm:w-9 sm:h-9 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center flex-shrink-0 group-hover:bg-gold-400 group-hover:text-white transition-colors duration-300">
                    <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-400 group-hover:text-white transition-colors" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-serif text-sm xs:text-base sm:text-xl font-bold text-white block leading-none">
                      15+
                    </span>
                    <span className="text-[8.5px] xs:text-[10px] uppercase font-semibold text-cream-200/75 tracking-wider block mt-0.5 leading-tight">
                      YEARS OF EXPERIENCE
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 sm:space-x-3 text-left border-l lg:border-l-0 lg:border-t border-white/10 pl-2 sm:pl-3 lg:pl-0 lg:pt-2.5 group min-w-0">
                  <div className="w-7 h-7 xs:w-8 xs:h-8 sm:w-9 sm:h-9 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center flex-shrink-0 group-hover:bg-gold-400 group-hover:text-white transition-colors duration-300">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-400 group-hover:text-white transition-colors" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-serif text-xs xs:text-sm sm:text-lg font-bold text-white uppercase tracking-wide block leading-none">
                      QUALITY
                    </span>
                    <span className="text-[8.5px] xs:text-[10px] uppercase font-semibold text-cream-200/75 tracking-wider block mt-0.5 leading-tight">
                      FOCUSED CONSTRUCTION
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Scroll Trigger Indicator */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="hidden lg:flex items-center space-x-2 text-white/70 text-xs tracking-widest uppercase pt-1 whitespace-nowrap"
              >
                <span>SCROLL TO EXPLORE</span>
                <ChevronDown className="w-3.5 h-3.5 text-gold-400 animate-bounce" />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
