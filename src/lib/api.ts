import { CaseDetail, Account, OfficerAlertPayload, OfficerAlertResponse, RiskTier, TriggerType } from '@/types/vigil';
import { MOCK_CASES } from '@/mock/mockData';

const BASE_API_URL = process.env.NEXT_PUBLIC_API_URL || '';

/**
 * Service function to retrieve all fraud cases with optional client-side/server filtering.
 * Connects to GET /complaints when backend is active, falls back to realistic synthetic data.
 */
export async function getCases(filters?: {
  risk_tier?: RiskTier | 'ALL';
  trigger_type?: TriggerType | 'ALL';
  search?: string;
}): Promise<CaseDetail[]> {
  try {
    if (BASE_API_URL) {
      const params = new URLSearchParams();
      if (filters?.risk_tier && filters.risk_tier !== 'ALL') params.append('risk_tier', filters.risk_tier);
      if (filters?.trigger_type && filters.trigger_type !== 'ALL') params.append('trigger_type', filters.trigger_type);
      if (filters?.search) params.append('q', filters.search);

      const res = await fetch(`${BASE_API_URL}/complaints?${params.toString()}`);
      if (res.ok) {
        return await res.json();
      }
    }
  } catch (err) {
    console.warn('[VIGIL API] Live backend unavailable, using synthetic simulation dataset:', err);
  }

  // Simulated latency for realistic investigator feel
  await new Promise((resolve) => setTimeout(resolve, 150));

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
 * Connects to GET /complaints/{id} when backend is active.
 */
export async function getCase(id: string): Promise<CaseDetail | null> {
  try {
    if (BASE_API_URL) {
      const res = await fetch(`${BASE_API_URL}/complaints/${encodeURIComponent(id)}`);
      if (res.ok) {
        return await res.json();
      }
    }
  } catch (err) {
    console.warn(`[VIGIL API] Live backend unavailable for case ${id}, using mock:`, err);
  }

  await new Promise((resolve) => setTimeout(resolve, 120));
  return MOCK_CASES[id] || null;
}

/**
 * Service function to retrieve account forensic intelligence details.
 * Connects to GET /accounts/{id} when backend is active.
 */
export async function getAccount(accountId: string, caseId?: string): Promise<Account | null> {
  try {
    if (BASE_API_URL) {
      const res = await fetch(`${BASE_API_URL}/accounts/${encodeURIComponent(accountId)}`);
      if (res.ok) {
        return await res.json();
      }
    }
  } catch (err) {
    console.warn(`[VIGIL API] Live backend unavailable for account ${accountId}, using mock:`, err);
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
 * Connects to POST /alerts/{prediction_id}/notify when backend is active.
 *
 * NOTE: This triggers simulated secure dispatch / SMS prototype notification.
 * VIGIL does NOT execute real automated freezing or telecommunication actions.
 */
export async function notifyOfficer(payload: OfficerAlertPayload): Promise<OfficerAlertResponse> {
  try {
    if (BASE_API_URL) {
      const res = await fetch(`${BASE_API_URL}/alerts/${encodeURIComponent(payload.prediction_id)}/notify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        return await res.json();
      }
    }
  } catch (err) {
    console.warn('[VIGIL API] Live notification dispatch endpoint unavailable, using mock:', err);
  }

  // Simulated asynchronous dispatch delay
  await new Promise((resolve) => setTimeout(resolve, 600));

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
