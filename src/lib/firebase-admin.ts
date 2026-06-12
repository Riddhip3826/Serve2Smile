import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

// Using JSON parse because static import of JSON outside src/ can cause TS resolution issues config
const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
let firebaseConfig: any = {};
if (fs.existsSync(configPath)) {
  firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

if (!getApps().length && firebaseConfig.projectId) {
  console.log("Initializing firebase admin with projectId:", firebaseConfig.projectId);
  initializeApp({
    projectId: firebaseConfig.projectId,
  });
}

export const adminDb = getApps().length ? getFirestore(firebaseConfig.firestoreDatabaseId || '(default)') : null;
console.log("Firebase Admin DB initialized:", !!adminDb);
