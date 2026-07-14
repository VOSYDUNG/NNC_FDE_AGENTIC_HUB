export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}
export interface MeetingType { name: string; durationMinutes: number; description: string; }
export interface CapabilityItem { title: string; body: string; }
export interface ProjectItem { name: string; status: string; description: string; link?: string; image?: string; }
export interface ProfileContent {
  name: string; title: string; taglineVi: string; taglineEn: string; bioShort: string; bioLong: string; companyContext: string;
  capabilities: CapabilityItem[]; process: string[];
}
export interface RuntimeConfig {
  configured: boolean;
  firebase?: Partial<FirebaseWebConfig>;
  backend?: { publicApiBaseUrl?: string; publicWebUrl?: string };
  access: { adminEmails: string[]; allowedEmailDomains: string[]; };
  booking: { enabled: boolean; timezone?: string; minimumNoticeHours?: number; meetingTypes?: MeetingType[]; onsiteLocation?: string; };
  branding: { showNncLogo?: boolean; logoPath?: string; };
  content: { profile?: Partial<ProfileContent>; projects?: ProjectItem[]; product?: Record<string, unknown>; identity?: Record<string, unknown>; };
}
