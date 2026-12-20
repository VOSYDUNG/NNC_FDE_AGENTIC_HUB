import type { RuntimeConfig } from '../config/types';

function apiBase(config: RuntimeConfig): string {
  const raw = config.backend?.publicApiBaseUrl?.replace(/\/$/, '') || '';
  return raw;
}

async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
    ...init
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || `Lỗi HTTP ${res.status}`);
  }
  return data as T;
}

export async function getAdminSession(config: RuntimeConfig): Promise<{ authenticated: boolean; email?: string }> {
  return requestJson(`${apiBase(config)}/api/auth/me`);
}

export async function loginAdmin(config: RuntimeConfig, email: string, password: string): Promise<{ ok: boolean; email: string }> {
  return requestJson(`${apiBase(config)}/api/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

export async function logoutAdmin(config: RuntimeConfig): Promise<void> {
  await requestJson(`${apiBase(config)}/api/auth/logout`, { method: 'POST' });
}

export async function fetchAdminBookings<T>(config: RuntimeConfig): Promise<T[]> {
  const res = await requestJson<{ ok: boolean; items: T[] }>(`${apiBase(config)}/api/admin/bookings`);
  return res.items || [];
}

export async function decideAdminBooking(
  config: RuntimeConfig,
  id: string,
  status: 'approved' | 'rejected' | 'reschedule_required',
  decisionReason = ''
): Promise<void> {
  await requestJson(`${apiBase(config)}/api/admin/bookings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status, decisionReason })
  });
}

export async function fetchAdminLeads<T>(config: RuntimeConfig): Promise<T[]> {
  const res = await requestJson<{ ok: boolean; items: T[] }>(`${apiBase(config)}/api/admin/leads`);
  return res.items || [];
}

export async function updateAdminLeadStatus(config: RuntimeConfig, id: string, status: string): Promise<void> {
  await requestJson(`${apiBase(config)}/api/admin/leads/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
}
