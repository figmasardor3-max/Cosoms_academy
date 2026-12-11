import fs from 'node:fs';
import path from 'node:path';
import {
  cert,
  getApp,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

interface AppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

export interface FirebaseAdminContext {
  app: App | null;
  auth: Auth | null;
  db: Firestore | null;
  projectId: string | null;
  databaseId: string | null;
  hasServiceAccount: boolean;
  initError: string | null;
}

function readAppletConfig(): AppletConfig {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8')) as AppletConfig;
  } catch {
    return {};
  }
}

let cachedContext: FirebaseAdminContext | null = null;

export function getFirebaseAdmin(): FirebaseAdminContext {
  if (cachedContext) return cachedContext;

  const appletConfig = readAppletConfig();
  const fallbackProjectId =
    appletConfig.projectId && appletConfig.projectId !== 'remixed-project-id'
      ? appletConfig.projectId
      : null;

  const databaseId =
    process.env.FIREBASE_DATABASE_ID?.trim() ||
    (appletConfig.firestoreDatabaseId &&
    appletConfig.firestoreDatabaseId !== 'remixed-firestore-database-id'
      ? appletConfig.firestoreDatabaseId
      : null);

  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();

  if (rawServiceAccount) {
    try {
      const parsed = JSON.parse(rawServiceAccount) as {
        project_id?: string;
        client_email?: string;
        private_key?: string;
      };

      if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
        cachedContext = {
          app: null,
          auth: null,
          db: null,
          projectId: fallbackProjectId,
          databaseId,
          hasServiceAccount: false,
          initError:
            'FIREBASE_SERVICE_ACCOUNT_JSON не содержит обязательных полей project_id, client_email или private_key.',
        };
        return cachedContext;
      }

      const serviceAccount: ServiceAccount = {
        projectId: parsed.project_id,
        clientEmail: parsed.client_email,
        privateKey: parsed.private_key.replace(/\\n/g, '\n'),
      };

      const app = getApps().length
        ? getApp()
        : initializeApp({
            credential: cert(serviceAccount),
            projectId: parsed.project_id,
          });

      const db =
        databaseId && databaseId !== '(default)'
          ? getFirestore(app, databaseId)
          : getFirestore(app);

      cachedContext = {
        app,
        auth: getAuth(app),
        db,
        projectId: parsed.project_id,
        databaseId,
        hasServiceAccount: true,
        initError: null,
      };
      return cachedContext;
    } catch {
      cachedContext = {
        app: null,
        auth: null,
        db: null,
        projectId: fallbackProjectId,
        databaseId,
        hasServiceAccount: false,
        initError: 'Не удалось разобрать JSON в переменной окружения FIREBASE_SERVICE_ACCOUNT_JSON.',
      };
      return cachedContext;
    }
  }

  // Without service account JSON, initialize app with projectId only for verifyIdToken (needs no IAM)
  if (fallbackProjectId) {
    const app = getApps().length ? getApp() : initializeApp({ projectId: fallbackProjectId });
    cachedContext = {
      app,
      auth: getAuth(app),
      db: null,
      projectId: fallbackProjectId,
      databaseId,
      hasServiceAccount: false,
      initError: null,
    };
    return cachedContext;
  }

  cachedContext = {
    app: null,
    auth: null,
    db: null,
    projectId: null,
    databaseId: null,
    hasServiceAccount: false,
    initError: 'Не заданы параметры Firebase-проекта на сервере.',
  };
  return cachedContext;
}
