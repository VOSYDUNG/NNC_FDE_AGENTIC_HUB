import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import type { RuntimeConfig } from '../config/types';

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  googleProvider: GoogleAuthProvider;
}

let services: FirebaseServices | null = null;

export function getFirebaseServices(config: RuntimeConfig): FirebaseServices | null {
  if (services) return services;
  const f = config.firebase;
  if (!config.configured || !f?.apiKey || !f.authDomain || !f.projectId || !f.appId) {
    return null;
  }
  const app = initializeApp(f as Required<typeof f>);
  services = {
    app,
    auth: getAuth(app),
    db: getFirestore(app),
    googleProvider: new GoogleAuthProvider()
  };
  services.googleProvider.setCustomParameters({ prompt: 'select_account' });
  return services;
}
