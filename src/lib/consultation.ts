import { CONSTRUCTION_PACKAGES, PackageTier } from '@/data/packagesData';

export const PROJECT_TYPES = [
  'Individual House Construction',
  'Luxury Villa Construction',
  'Residential Building Construction',
  'Commercial Building Construction',
  'Home Renovation & Reconstruction',
  'Interior Design & Execution',
  'Turnkey Construction',
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

const PROJECT_TYPE_PACKAGE_RANGE: Partial<Record<ProjectType, [string, string]>> = {
  'Individual House Construction': ['budget-friendly', 'builders-choice'],
  'Luxury Villa Construction': ['builders-choice', 'vennila-elite'],
  'Residential Building Construction': ['value-for-money', 'builders-choice'],
  'Turnkey Construction': ['budget-friendly', 'vennila-elite'],
};

export interface CostEstimateResult {
  mode: 'package-estimate' | 'custom-quote' | 'awaiting-area' | 'invalid-area';
  projectType: ProjectType;
  areaSqFt: number | null;
  minRatePerSqFt: number | null;
  maxRatePerSqFt: number | null;
  minTotalCost: number | null;
  maxTotalCost: number | null;
  tierLabel: string | null;
}

export interface ConsultationFormInput {
  fullName: string;
  mobileNumber: string;
  emailAddress: string;
  projectLocation: string;
  projectType: string;
  builtUpArea: string;
  projectNotes: string;
  privacyAccepted: boolean;
}

export interface NormalizedConsultationPayload {
  fullName: string;
  mobileNumber: string;
  emailAddress: string;
  projectLocation: string;
  projectType: ProjectType;
  builtUpAreaSqFt: number;
  projectNotes: string;
  privacyAccepted: true;
  estimatedRangeText: string;
}

const packageById = (id: string): PackageTier | undefined =>
  CONSTRUCTION_PACKAGES.find((pkg) => pkg.id === id);

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatIndianNumber(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(value);
}

export function parseBuiltUpArea(raw: string): {
  status: 'empty' | 'valid' | 'invalid';
  value: number | null;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { status: 'empty', value: null };
  }
  if (!/^\d+(?:\.\d+)?$/.test(trimmed)) {
    return {
      status: 'invalid',
      value: null,
      error: 'Please enter a valid positive number for built-up area (Sq. Ft.).',
    };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return {
      status: 'invalid',
      value: null,
      error: 'Built-up area must be greater than 0 sq. ft.',
    };
  }
  if (parsed > 500000) {
    return {
      status: 'invalid',
      value: null,
      error: 'Please enter a realistic built-up area under 5,00,000 sq. ft.',
    };
  }
  return { status: 'valid', value: parsed };
}

export function estimateConstructionCost(
  projectType: ProjectType,
  rawBuiltUpArea: string
): CostEstimateResult {
  const parsedArea = parseBuiltUpArea(rawBuiltUpArea);
  const rangeIds = PROJECT_TYPE_PACKAGE_RANGE[projectType];

  if (!rangeIds) {
    return {
      mode: parsedArea.status === 'invalid' ? 'invalid-area' : 'custom-quote',
      projectType,
      areaSqFt: parsedArea.value,
      minRatePerSqFt: null,
      maxRatePerSqFt: null,
      minTotalCost: null,
      maxTotalCost: null,
      tierLabel: null,
    };
  }

  const [minId, maxId] = rangeIds;
  const minPkg = packageById(minId);
  const maxPkg = packageById(maxId);

  if (!minPkg || !maxPkg) {
    return {
      mode: 'custom-quote',
      projectType,
      areaSqFt: parsedArea.value,
      minRatePerSqFt: null,
      maxRatePerSqFt: null,
      minTotalCost: null,
      maxTotalCost: null,
      tierLabel: null,
    };
  }

  const minRate = Math.min(minPkg.price, maxPkg.price);
  const maxRate = Math.max(minPkg.price, maxPkg.price);
  const tierLabel =
    minPkg.id === maxPkg.id
      ? `${minPkg.name} (${formatINR(minRate)}/sq.ft)`
      : `${minPkg.name} to ${maxPkg.name} (${formatINR(minRate)} – ${formatINR(maxRate)} / sq.ft)`;

  if (parsedArea.status === 'invalid') {
    return {
      mode: 'invalid-area',
      projectType,
      areaSqFt: null,
      minRatePerSqFt: minRate,
      maxRatePerSqFt: maxRate,
      minTotalCost: null,
      maxTotalCost: null,
      tierLabel,
    };
  }

  if (parsedArea.status === 'empty' || parsedArea.value === null) {
    return {
      mode: 'awaiting-area',
      projectType,
      areaSqFt: null,
      minRatePerSqFt: minRate,
      maxRatePerSqFt: maxRate,
      minTotalCost: null,
      maxTotalCost: null,
      tierLabel,
    };
  }

  return {
    mode: 'package-estimate',
    projectType,
    areaSqFt: parsedArea.value,
    minRatePerSqFt: minRate,
    maxRatePerSqFt: maxRate,
    minTotalCost: Math.round(parsedArea.value * minRate),
    maxTotalCost: Math.round(parsedArea.value * maxRate),
    tierLabel,
  };
}

export function normalizeIndianMobile(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  const match = cleaned.match(/^(?:\+91|91|0)?([6-9]\d{9})$/);
  return match ? match[1] : null;
}

export function isProjectType(value: string): value is ProjectType {
  return (PROJECT_TYPES as readonly string[]).includes(value);
}

export function validateConsultationForm(input: ConsultationFormInput): {
  errors: Partial<Record<keyof ConsultationFormInput, string>>;
  payload: NormalizedConsultationPayload | null;
} {
  const errors: Partial<Record<keyof ConsultationFormInput, string>> = {};

  const fullName = input.fullName.trim();
  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  const normalizedMobile = normalizeIndianMobile(input.mobileNumber);
  if (!normalizedMobile) {
    errors.mobileNumber = 'Please enter a valid 10-digit Indian mobile number starting with 6–9.';
  }

  const emailAddress = input.emailAddress.trim();
  if (emailAddress && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress)) {
    errors.emailAddress = 'Please enter a valid email address.';
  }

  const projectLocation = input.projectLocation.trim();
  if (!projectLocation || projectLocation.length < 2) {
    errors.projectLocation = 'Please enter your project location in Chennai.';
  }

  if (!isProjectType(input.projectType)) {
    errors.projectType = 'Please select a valid project type.';
  }

  const parsedArea = parseBuiltUpArea(input.builtUpArea);
  if (parsedArea.status === 'empty') {
    errors.builtUpArea = 'Please enter an approximate built-up area greater than 0 sq. ft.';
  } else if (parsedArea.status === 'invalid') {
    errors.builtUpArea = parsedArea.error;
  }

  if (!input.privacyAccepted) {
    errors.privacyAccepted = 'Please agree to the Privacy Policy and consent to being contacted.';
  }

  if (Object.keys(errors).length > 0 || !normalizedMobile || !isProjectType(input.projectType) || parsedArea.value === null) {
    return { errors, payload: null };
  }

  const estimate = estimateConstructionCost(input.projectType, input.builtUpArea);
  const estimatedRangeText =
    estimate.mode === 'package-estimate' &&
    estimate.minTotalCost !== null &&
    estimate.maxTotalCost !== null
      ? `${formatINR(estimate.minTotalCost)} – ${formatINR(estimate.maxTotalCost)} (${estimate.tierLabel})`
      : 'Custom Quote After Site Inspection';

  return {
    errors: {},
    payload: {
      fullName,
      mobileNumber: `+91 ${normalizedMobile}`,
      emailAddress,
      projectLocation,
      projectType: input.projectType,
      builtUpAreaSqFt: parsedArea.value,
      projectNotes: input.projectNotes.trim(),
      privacyAccepted: true,
      estimatedRangeText,
    },
  };
}
