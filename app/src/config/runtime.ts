import type { RuntimeConfig } from './types';
import { defaultMeetingTypes } from '../content/defaultContent';

const fallback: RuntimeConfig = {
  configured: false,
  firebase: {},
  backend: { publicApiBaseUrl: 'http://localhost:8080' },
  access: { adminEmails: [], allowedEmailDomains: [] },
  booking: { enabled: false, timezone: 'Asia/Ho_Chi_Minh', minimumNoticeHours: 24, meetingTypes: defaultMeetingTypes },
  branding: {},
  content: {}
};

export async function loadRuntimeConfig(): Promise<RuntimeConfig> {
  try {
    const response = await fetch('/runtime-config.json', { cache: 'no-store' });
    if (!response.ok) return fallback;
    const loaded = (await response.json()) as RuntimeConfig;
    return {
      ...fallback,
      ...loaded,
      backend: { ...fallback.backend, ...loaded.backend },
      access: { ...fallback.access, ...loaded.access },
      booking: {
        ...fallback.booking,
        ...loaded.booking,
        meetingTypes: loaded.booking?.meetingTypes?.length ? loaded.booking.meetingTypes : defaultMeetingTypes
      },
      branding: { ...fallback.branding, ...loaded.branding }
    };
  } catch {
    return fallback;
  }
}
