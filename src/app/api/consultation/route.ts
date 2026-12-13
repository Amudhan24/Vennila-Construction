import { NextRequest, NextResponse } from 'next/server';
import { COMPANY_INFO } from '@/data/companyData';
import {
  ConsultationFormInput,
  NormalizedConsultationPayload,
  validateConsultationForm,
} from '@/lib/consultation';

const DEDUPE_WINDOW_MS = 60_000;
const recentSubmissions = new Map<string, number>();

function cleanupExpiredSignatures(now: number) {
  recentSubmissions.forEach((timestamp, key) => {
    if (now - timestamp > DEDUPE_WINDOW_MS) {
      recentSubmissions.delete(key);
    }
  });
}

function getSubmissionSignature(payload: NormalizedConsultationPayload): string {
  return [
    payload.mobileNumber,
    payload.projectLocation.toLowerCase(),
    payload.projectType,
    payload.builtUpAreaSqFt,
  ].join('|');
}

async function deliverToWebhook(webhookUrl: string, payload: NormalizedConsultationPayload) {
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: 'vennila-construction-website',
      submittedAt: new Date().toISOString(),
      ...payload,
    }),
  });

  if (!response.ok) {
    throw new Error(`Webhook responded with HTTP ${response.status}`);
  }
}

function buildEnquirySummary(payload: NormalizedConsultationPayload) {
  const subject = `New Chennai Construction Enquiry: ${payload.projectType} (${payload.builtUpAreaSqFt} sq.ft)`;
  const textBody = [
    `Full Name: ${payload.fullName}`,
    `Mobile Number: ${payload.mobileNumber}`,
    `Email Address: ${payload.emailAddress || 'Not provided'}`,
    `Project Location: ${payload.projectLocation}`,
    `Project Type: ${payload.projectType}`,
    `Approx. Built-up Area: ${payload.builtUpAreaSqFt} Sq. Ft.`,
    `Estimated Budget Range: ${payload.estimatedRangeText}`,
    `Project Notes: ${payload.projectNotes || 'None'}`,
    `Consent Given: Yes`,
  ].join('\n');

  return { subject, textBody };
}

async function deliverViaResend(apiKey: string, payload: NormalizedConsultationPayload) {
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Vennila Construction <onboarding@resend.dev>';
  const { subject, textBody } = buildEnquirySummary(payload);

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [COMPANY_INFO.email],
      reply_to: payload.emailAddress || undefined,
      subject,
      text: textBody,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend responded with HTTP ${response.status}`);
  }
}

async function deliverViaWeb3Forms(accessKey: string, payload: NormalizedConsultationPayload) {
  const { subject, textBody } = buildEnquirySummary(payload);

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      access_key: accessKey,
      subject,
      from_name: 'Vennila Construction Website',
      name: payload.fullName,
      phone: payload.mobileNumber,
      email: payload.emailAddress || COMPANY_INFO.email,
      location: payload.projectLocation,
      project_type: payload.projectType,
      built_up_area_sqft: payload.builtUpAreaSqFt,
      estimated_budget: payload.estimatedRangeText,
      message: textBody,
    }),
  });

  const result = (await response.json().catch(() => null)) as { success?: boolean } | null;
  if (!response.ok || !result?.success) {
    throw new Error(`Web3Forms responded with HTTP ${response.status}`);
  }
}

export async function POST(request: NextRequest) {
  let rawBody: Partial<ConsultationFormInput>;
  try {
    rawBody = (await request.json()) as Partial<ConsultationFormInput>;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request body. Please check your form entries.' },
      { status: 400 }
    );
  }

  const { errors, payload } = validateConsultationForm({
    fullName: String(rawBody.fullName ?? ''),
    mobileNumber: String(rawBody.mobileNumber ?? ''),
    emailAddress: String(rawBody.emailAddress ?? ''),
    projectLocation: String(rawBody.projectLocation ?? ''),
    projectType: String(rawBody.projectType ?? ''),
    builtUpArea: String(rawBody.builtUpArea ?? ''),
    projectNotes: String(rawBody.projectNotes ?? ''),
    privacyAccepted: Boolean(rawBody.privacyAccepted),
  });

  if (!payload) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Please correct the highlighted form errors before submitting.',
        fieldErrors: errors,
      },
      { status: 400 }
    );
  }

  const now = Date.now();
  cleanupExpiredSignatures(now);
  const signature = getSubmissionSignature(payload);
  if (recentSubmissions.has(signature)) {
    return NextResponse.json(
      {
        ok: false,
        code: 'DUPLICATE_SUBMISSION',
        error: 'We already received this consultation enquiry moments ago. Our team will contact you shortly.',
      },
      { status: 409 }
    );
  }

  const webhookUrl = process.env.CONSULTATION_WEBHOOK_URL?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const web3formsKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();

  if (!webhookUrl && !resendApiKey && !web3formsKey) {
    console.warn('[consultation] Submission rejected: no delivery env var (CONSULTATION_WEBHOOK_URL, RESEND_API_KEY, WEB3FORMS_ACCESS_KEY) is configured.');
    return NextResponse.json(
      {
        ok: false,
        code: 'BACKEND_NOT_CONFIGURED',
        error: `Enquiry delivery service is not configured yet. Please call ${COMPANY_INFO.phone} or reach us on WhatsApp for an immediate estimate.`,
      },
      { status: 503 }
    );
  }

  try {
    if (webhookUrl) {
      await deliverToWebhook(webhookUrl, payload);
    } else if (resendApiKey) {
      await deliverViaResend(resendApiKey, payload);
    } else if (web3formsKey) {
      await deliverViaWeb3Forms(web3formsKey, payload);
    }

    recentSubmissions.set(signature, now);

    return NextResponse.json({
      ok: true,
      message: 'Consultation request received successfully.',
    });
  } catch (err) {
    console.error('[consultation] Delivery failure:', err);
    return NextResponse.json(
      {
        ok: false,
        code: 'DELIVERY_FAILED',
        error: `Unable to submit your enquiry right now. Please try again or call ${COMPANY_INFO.phone}.`,
      },
      { status: 502 }
    );
  }
}
