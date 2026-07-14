import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'node:fs';

export function getAdminDb(env = process.env) {
  if (!getApps().length) {
    const path = env.GOOGLE_APPLICATION_CREDENTIALS;
    if (path && fs.existsSync(path)) {
      const json = JSON.parse(fs.readFileSync(path, 'utf8'));
      initializeApp({ credential: cert(json), projectId: env.FIREBASE_PROJECT_ID || json.project_id });
    } else {
      initializeApp({ credential: applicationDefault(), projectId: env.FIREBASE_PROJECT_ID });
    }
  }
  return getFirestore();
}
