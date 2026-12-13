'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Calculator,
  Phone,
  Mail,
  MapPin,
  Globe,
  AlertCircle,
} from 'lucide-react';
import { COMPANY_INFO } from '@/data/companyData';
import {
  ConsultationFormInput,
  PROJECT_TYPES,
  ProjectType,
  estimateConstructionCost,
  formatINR,
  formatIndianNumber,
  parseBuiltUpArea,
  validateConsultationForm,
} from '@/lib/consultation';

const INITIAL_FORM_DATA: ConsultationFormInput = {
  fullName: '',
  mobileNumber: '',
  emailAddress: '',
  projectLocation: '',
  projectType: 'Luxury Villa Construction',
  builtUpArea: '2500',
  projectNotes: '',
  privacyAccepted: false,
};

export const CostEstimatorForm: React.FC = () => {
  const [formData, setFormData] = useState<ConsultationFormInput>(INITIAL_FORM_DATA);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof ConsultationFormInput, string>>>({});

  const isSubmittingRef = useRef(false);
  const lastSubmittedSignatureRef = useRef<string | null>(null);

  const selectedProjectType: ProjectType = (PROJECT_TYPES as readonly string[]).includes(
    formData.projectType
  )
    ? (formData.projectType as ProjectType)
    : 'Luxury Villa Construction';

  const estimate = useMemo(
    () => estimateConstructionCost(selectedProjectType, formData.builtUpArea),
    [selectedProjectType, formData.builtUpArea]
  );

  const phoneHref = `tel:${COMPANY_INFO.phone.replace(/[^0-9+]/g, '')}`;
  const whatsappHref = `https://wa.me/${COMPANY_INFO.whatsapp.replace(/[^0-9]/g, '')}`;

  const updateField = <K extends keyof ConsultationFormInput>(
    field: K,
    value: ConsultationFormInput[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSubmitError(null);
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleAreaChange = (rawValue: string) => {
    setFormData((prev) => ({ ...prev, builtUpArea: rawValue }));
    setSubmitError(null);
    const parsed = parseBuiltUpArea(rawValue);
    setErrors((prev) => {
      const next = { ...prev };
      if (parsed.status === 'invalid' && parsed.error) {
        next.builtUpArea = parsed.error;
      } else {
        delete next.builtUpArea;
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || loading) return;

    setSubmitError(null);
    const { errors: validationErrors, payload } = validateConsultationForm(formData);
    setErrors(validationErrors);
    if (!payload) return;

    const signature = [
      payload.mobileNumber,
      payload.projectLocation.toLowerCase(),
      payload.projectType,
      payload.builtUpAreaSqFt,
    ].join('|');

    if (lastSubmittedSignatureRef.current === signature) {
      setSubmitError(
        'This consultation enquiry has already been submitted. Modify a detail above or wait before sending again.'
      );
      return;
    }

    isSubmittingRef.current = true;
    setLoading(true);

    try {
      const response = await fetch('/api/consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Partial<Record<keyof ConsultationFormInput, string>>;
      } | null;

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setSubmitError(
          data?.error ||
            `Unable to submit your enquiry right now. Please call ${COMPANY_INFO.phone} for immediate assistance.`
        );
        return;
      }

      lastSubmittedSignatureRef.current = signature;
      setSubmitted(true);
    } catch {
      setSubmitError(
        `Network error while sending your enquiry. Please try again or call ${COMPANY_INFO.phone}.`
      );
    } finally {
      isSubmittingRef.current = false;
      setLoading(false);
    }
  };

  const handleReset = () => {
    lastSubmittedSignatureRef.current = null;
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setSubmitError(null);
    setSubmitted(false);
  };

  return (
    <section
      id="consultation"
      aria-label="Free construction consultation and house construction cost calculator in Chennai"
      className="py-14 sm:py-20 lg:py-24 bg-cream-100 relative overflow-hidden"
    >
      <div className="container-luxury px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white rounded-2xl sm:rounded-3xl border border-cream-400 p-4 sm:p-8 lg:p-12 shadow-luxury overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Header, Cost Estimator Card & Contact Team */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-5 sm:space-y-6 min-w-0"
            >
              <div className="space-y-2.5 sm:space-y-3">
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] sm:tracking-[0.25em] text-gold-400 block">
                  FREE CONSTRUCTION CONSULTATION IN CHENNAI
                </span>
                <h2 className="font-serif fluid-section-title font-bold text-charcoal-900">
                  <span className="block">YOUR DREAM HOME.</span>
                  <span className="block">OUR EXPERTISE.</span>
                </h2>
                <p className="text-sm text-charcoal-800/80 leading-relaxed font-normal">
                  Planning to build your dream home in Chennai? Connect with Vennila Construction for personalized construction guidance, house planning, budget estimation, and turnkey building solutions. Our team helps you plan every stage of your construction journey, from foundation to final handover.
                </p>
              </div>

              {/* Black & Gold Construction Estimator Card */}
              <div className="bg-charcoal-900 text-white p-5 sm:p-6 rounded-xl border border-gold-400/30 space-y-3.5 sm:space-y-4 shadow-lg">
                <div className="flex items-start space-x-2 text-gold-400 text-xs uppercase font-semibold tracking-wider">
                  <Calculator className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>INSTANT HOUSE CONSTRUCTION COST ESTIMATOR</span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs text-cream-200/80 uppercase tracking-wide block">
                    YOUR ESTIMATED CONSTRUCTION BUDGET
                  </span>
                  <div
                    aria-live="polite"
                    className="font-serif text-xl sm:text-2xl xl:text-[26px] font-bold text-gold-400 leading-tight break-words"
                  >
                    {estimate.mode === 'package-estimate' &&
                    estimate.minTotalCost !== null &&
                    estimate.maxTotalCost !== null
                      ? `${formatINR(estimate.minTotalCost)} – ${formatINR(estimate.maxTotalCost)}*`
                      : estimate.mode === 'custom-quote'
                      ? 'Custom Quote After Site Inspection'
                      : estimate.mode === 'invalid-area'
                      ? 'Enter a Valid Area (> 0 Sq. Ft.)'
                      : 'Enter Built-up Area (Sq. Ft.)'}
                  </div>

                  {estimate.mode === 'package-estimate' && estimate.tierLabel && (
                    <p className="text-[11px] text-cream-200/80 leading-snug pt-0.5">
                      {estimate.projectType} • {estimate.areaSqFt ? `${formatIndianNumber(estimate.areaSqFt)} Sq. Ft.` : ''} • {estimate.tierLabel}
                    </p>
                  )}

                  {estimate.mode === 'custom-quote' && (
                    <p className="text-[11px] text-cream-200/80 leading-snug pt-0.5">
                      {estimate.projectType} costs are tailored after evaluating structural scope, site conditions, and finishing requirements in Chennai.
                    </p>
                  )}
                </div>

                <p className="text-[11px] text-cream-300/70 leading-relaxed italic border-t border-gold-400/20 pt-3">
                  This is an approximate construction cost estimate. Final pricing depends on site conditions, material specifications, architectural design, and project requirements.
                </p>
              </div>

              {/* Contact Information */}
              <div className="space-y-3 pt-1 text-xs sm:text-[13px] text-charcoal-900">
                <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal-900">
                  Talk to Our Construction Team
                </h3>

                <div className="flex items-center space-x-3 font-semibold min-w-0">
                  <Phone className="w-4 h-4 text-gold-400 flex-shrink-0" />
                  <a href={phoneHref} className="hover:text-gold-500 transition-colors">
                    Phone: {COMPANY_INFO.phone}
                  </a>
                </div>

                <div className="flex items-center space-x-3 font-semibold min-w-0">
                  <Mail className="w-4 h-4 text-gold-400 flex-shrink-0" />
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="hover:text-gold-500 break-all sm:break-normal transition-colors"
                  >
                    Email: {COMPANY_INFO.email}
                  </a>
                </div>

                <div className="flex items-center space-x-3 font-semibold min-w-0">
                  <MapPin className="w-4 h-4 text-gold-400 flex-shrink-0" />
                  <span>Service Location: Chennai, Tamil Nadu, India</span>
                </div>

                <div className="flex items-center space-x-3 font-semibold min-w-0">
                  <Globe className="w-4 h-4 text-gold-400 flex-shrink-0" />
                  <a
                    href="https://www.vennilaconstruction.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold-500 transition-colors break-all sm:break-normal"
                  >
                    Website: www.vennilaconstruction.com
                  </a>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Consultation & Estimate Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 bg-cream-50 p-4 sm:p-6 lg:p-8 rounded-2xl border border-cream-400 min-w-0"
            >
              {submitted ? (
                <div className="py-10 sm:py-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-gold-400 text-white flex items-center justify-center mx-auto shadow-lg">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-charcoal-900">
                    Consultation Enquiry Received
                  </h3>
                  <p className="text-sm text-charcoal-800/90 max-w-md mx-auto leading-relaxed">
                    Thank you for contacting Vennila Construction. Our Chennai engineering team will review your project specifications and reach out shortly with a tailored construction estimate.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="min-h-[44px] px-4 text-xs font-semibold uppercase tracking-wider text-gold-500 hover:underline pt-2"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div>
                      <label
                        htmlFor="consultation-full-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal-900 mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="consultation-full-name"
                        type="text"
                        autoComplete="name"
                        value={formData.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        placeholder="Enter your full name"
                        className={`w-full min-h-[44px] px-3.5 sm:px-4 py-2.5 text-base sm:text-sm rounded-lg border bg-white focus:outline-none focus:border-gold-400 ${
                          errors.fullName ? 'border-red-500' : 'border-cream-400'
                        }`}
                      />
                      {errors.fullName && (
                        <span className="text-[11px] text-red-600 mt-1 block">{errors.fullName}</span>
                      )}
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label
                        htmlFor="consultation-mobile"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal-900 mb-1.5"
                      >
                        Mobile Number *
                      </label>
                      <input
                        id="consultation-mobile"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={formData.mobileNumber}
                        onChange={(e) => updateField('mobileNumber', e.target.value)}
                        placeholder="Enter your 10-digit mobile number"
                        className={`w-full min-h-[44px] px-3.5 sm:px-3 xl:px-4 py-2.5 text-base sm:text-sm rounded-lg border bg-white focus:outline-none focus:border-gold-400 ${
                          errors.mobileNumber ? 'border-red-500' : 'border-cream-400'
                        }`}
                      />
                      {errors.mobileNumber && (
                        <span className="text-[11px] text-red-600 mt-1 block">
                          {errors.mobileNumber}
                        </span>
                      )}
                    </div>

                    {/* Email Address */}
                    <div>
                      <label
                        htmlFor="consultation-email"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal-900 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="consultation-email"
                        type="email"
                        autoComplete="email"
                        value={formData.emailAddress}
                        onChange={(e) => updateField('emailAddress', e.target.value)}
                        placeholder="Enter your email address"
                        className={`w-full min-h-[44px] px-3.5 sm:px-4 py-2.5 text-base sm:text-sm rounded-lg border bg-white focus:outline-none focus:border-gold-400 ${
                          errors.emailAddress ? 'border-red-500' : 'border-cream-400'
                        }`}
                      />
                      {errors.emailAddress && (
                        <span className="text-[11px] text-red-600 mt-1 block">
                          {errors.emailAddress}
                        </span>
                      )}
                    </div>

                    {/* Project Location */}
                    <div>
                      <label
                        htmlFor="consultation-location"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal-900 mb-1.5"
                      >
                        Project Location *
                      </label>
                      <input
                        id="consultation-location"
                        type="text"
                        value={formData.projectLocation}
                        onChange={(e) => updateField('projectLocation', e.target.value)}
                        placeholder="Enter your location in Chennai"
                        className={`w-full min-h-[44px] px-3.5 sm:px-3 xl:px-4 py-2.5 text-base sm:text-sm rounded-lg border bg-white focus:outline-none focus:border-gold-400 ${
                          errors.projectLocation ? 'border-red-500' : 'border-cream-400'
                        }`}
                      />
                      {errors.projectLocation && (
                        <span className="text-[11px] text-red-600 mt-1 block">
                          {errors.projectLocation}
                        </span>
                      )}
                    </div>

                    {/* Project Type */}
                    <div>
                      <label
                        htmlFor="consultation-project-type"
                        className="block sm:flex sm:min-h-[32px] sm:items-end text-xs font-semibold uppercase tracking-wider text-charcoal-900 mb-1.5"
                      >
                        Project Type
                      </label>
                      <select
                        id="consultation-project-type"
                        value={formData.projectType}
                        onChange={(e) => updateField('projectType', e.target.value)}
                        className={`w-full min-h-[44px] px-3.5 sm:px-3 xl:px-4 py-2.5 text-base sm:text-sm rounded-lg border bg-white focus:outline-none focus:border-gold-400 ${
                          errors.projectType ? 'border-red-500' : 'border-cream-400'
                        }`}
                      >
                        {PROJECT_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      {errors.projectType && (
                        <span className="text-[11px] text-red-600 mt-1 block">
                          {errors.projectType}
                        </span>
                      )}
                    </div>

                    {/* Built-up Area */}
                    <div>
                      <label
                        htmlFor="consultation-area"
                        className="block sm:flex sm:min-h-[32px] sm:items-end text-xs font-semibold uppercase tracking-wider text-charcoal-900 mb-1.5 leading-snug"
                      >
                        Approximate Built-up Area (Sq. Ft.)
                      </label>
                      <input
                        id="consultation-area"
                        type="number"
                        min={1}
                        step="any"
                        inputMode="decimal"
                        value={formData.builtUpArea}
                        onKeyDown={(e) => {
                          if (['-', '+', 'e', 'E'].includes(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        onChange={(e) => handleAreaChange(e.target.value)}
                        placeholder="Enter total construction area"
                        className={`w-full min-h-[44px] px-3.5 sm:px-4 py-2.5 text-base sm:text-sm rounded-lg border bg-white focus:outline-none focus:border-gold-400 ${
                          errors.builtUpArea ? 'border-red-500' : 'border-cream-400'
                        }`}
                      />
                      {errors.builtUpArea && (
                        <span className="text-[11px] text-red-600 mt-1 block">
                          {errors.builtUpArea}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Project Notes / Requirements */}
                  <div>
                    <label
                      htmlFor="consultation-notes"
                      className="block text-xs font-semibold uppercase tracking-wider text-charcoal-900 mb-1.5"
                    >
                      Project Notes / Requirements
                    </label>
                    <textarea
                      id="consultation-notes"
                      rows={3}
                      value={formData.projectNotes}
                      onChange={(e) => updateField('projectNotes', e.target.value)}
                      placeholder="Tell us about your plot size, number of floors, budget, preferred design, and construction requirements."
                      className="w-full px-3.5 sm:px-4 py-3 text-base sm:text-sm rounded-lg border border-cream-400 bg-white focus:outline-none focus:border-gold-400"
                    />
                  </div>

                  {/* Consent Checkbox */}
                  <div>
                    <div className="flex items-start space-x-2.5 text-xs text-charcoal-800 pt-1">
                      <input
                        type="checkbox"
                        id="privacy"
                        checked={formData.privacyAccepted}
                        onChange={(e) => updateField('privacyAccepted', e.target.checked)}
                        className="w-4 h-4 mt-0.5 rounded border-cream-400 text-gold-400 focus:ring-gold-400 flex-shrink-0"
                      />
                      <label htmlFor="privacy" className="cursor-pointer leading-snug">
                        I agree to the{' '}
                        <Link
                          href="/privacy-policy"
                          onClick={(e) => e.stopPropagation()}
                          className="underline text-gold-600 hover:text-gold-500 font-medium"
                        >
                          Privacy Policy
                        </Link>{' '}
                        and consent to being contacted regarding my construction enquiry.
                      </label>
                    </div>
                    {errors.privacyAccepted && (
                      <span className="text-[11px] text-red-600 mt-1 block">
                        {errors.privacyAccepted}
                      </span>
                    )}
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 space-y-2"
                    >
                      <div className="flex items-start space-x-2">
                        <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                      <div className="flex flex-wrap gap-3 pl-6 font-semibold">
                        <a href={phoneHref} className="underline hover:text-red-900">
                          Call {COMPANY_INFO.phone}
                        </a>
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline hover:text-red-900"
                        >
                          WhatsApp Construction Desk
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="luxury-shimmer w-full min-h-[48px] bg-gold-400 hover:bg-gold-500 text-white font-semibold uppercase tracking-wider text-xs sm:text-sm py-3.5 sm:py-4 px-5 rounded-xl shadow-luxury hover:shadow-luxury-hover transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                  >
                    {loading ? (
                      <span>Sending Enquiry...</span>
                    ) : (
                      <>
                        <span>GET FREE CONSTRUCTION ESTIMATE</span>
                        <ArrowRight className="w-4 h-4 flex-shrink-0" />
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-charcoal-800/70 leading-relaxed pt-1">
                    Explore verified house construction cost per square foot rates with our Chennai construction cost calculator above, or request a construction estimate from our trusted building contractors in Chennai for budget house construction, residential construction, turnkey house construction, and home renovation across Tamil Nadu.
                  </p>
                </form>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
