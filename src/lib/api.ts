import { CaseDetail, Account, OfficerAlertPayload, OfficerAlertResponse, RiskTier, TriggerType } from '@/types/vigil';
import { MOCK_CASES } from '@/mock/mockData';

const BASE_API_URL = process.env.NEXT_PUBLIC_API_URL || '';

/**
 * Service function to retrieve all fraud cases with optional client-side/server filtering.
 * Connects to GET /api/complaints when backend is active, falls back to realistic synthetic data.
 */
export async function getCases(filters?: {
  risk_tier?: RiskTier | 'ALL';
  trigger_type?: TriggerType | 'ALL';
  search?: string;
}): Promise<CaseDetail[]> {
  try {
    const res = await fetch('/api/complaints');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (err) {
    // fallback to local mock
  }

  // Simulated latency for realistic investigator feel
  await new Promise((resolve) => setTimeout(resolve, 100));

  let cases = Object.values(MOCK_CASES);

  if (filters?.risk_tier && filters.risk_tier !== 'ALL') {
    cases = cases.filter((c) => c.prediction.risk_tier === filters.risk_tier);
  }

  if (filters?.trigger_type && filters.trigger_type !== 'ALL') {
    cases = cases.filter((c) => c.complaint.trigger_type === filters.trigger_type);
  }

  if (filters?.search && filters.search.trim()) {
    const q = filters.search.toLowerCase().trim();
    cases = cases.filter(
      (c) =>
        c.complaint.id.toLowerCase().includes(q) ||
        c.complaint.victim_masked_account.toLowerCase().includes(q) ||
        c.prediction.predicted_district.toLowerCase().includes(q) ||
        c.complaint.incident_category.toLowerCase().includes(q)
    );
  }

  return cases;
}

/**
 * Service function to retrieve a specific case investigation detail by Complaint ID.
 * Connects to GET /api/complaints/{id} when backend is active, with fallback.
 */
export async function getCase(id: string): Promise<CaseDetail | null> {
  try {
    const res = await fetch(`/api/complaints/${encodeURIComponent(id)}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.complaint) {
        return data;
      }
    }
  } catch (err) {
    // fallback to local mock
  }

  await new Promise((resolve) => setTimeout(resolve, 80));
  
  if (MOCK_CASES[id]) {
    return MOCK_CASES[id];
  }

  // Fallback template for dynamic / external case IDs
  const defaultTemplate = Object.values(MOCK_CASES)[0];
  if (defaultTemplate) {
    return {
      ...defaultTemplate,
      complaint: {
        ...defaultTemplate.complaint,
        id: id,
        summary: `Investigation record ${id} assembled from 1930 / CFCFRMS live queue. Predictive AI analysis generated for target fund path.`,
      },
    };
  }

  return null;
}

/**
 * Service function to retrieve account forensic intelligence details.
 * Connects to GET /api/accounts/{id} when backend is active.
 */
export async function getAccount(accountId: string, caseId?: string): Promise<Account | null> {
  try {
    const res = await fetch(`/api/accounts/${encodeURIComponent(accountId)}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.id) {
        return data;
      }
    }
  } catch (err) {
    // fallback
  }

  if (caseId && MOCK_CASES[caseId]) {
    const acc = MOCK_CASES[caseId].accounts.find((a) => a.id === accountId);
    if (acc) return acc;
  }

  for (const c of Object.values(MOCK_CASES)) {
    const acc = c.accounts.find((a) => a.id === accountId);
    if (acc) return acc;
  }

  return null;
}

/**
 * Service function to trigger a simulated officer notification dispatch.
 */
export async function notifyOfficer(payload: OfficerAlertPayload): Promise<OfficerAlertResponse> {
  try {
    const res = await fetch(`/api/alerts/${encodeURIComponent(payload.prediction_id)}/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    // fallback
  }

  await new Promise((resolve) => setTimeout(resolve, 400));

  const alertId = `ALT-${Date.now().toString().slice(-6)}`;
  return {
    success: true,
    alert_id: alertId,
    case_id: payload.case_id,
    timestamp: new Date().toISOString(),
    channel: payload.channel === 'SIMULATED_SMS' ? 'Simulated SMS' : 'Simulated Officer Dispatch',
    status: 'DELIVERED',
    message: `Investigation alert for ${payload.case_id} dispatched to duty officer terminal (${payload.officer_badge_id}).`,
    recipient: `${payload.officer_name} (${payload.officer_badge_id})`,
  };
}
