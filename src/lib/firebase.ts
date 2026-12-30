import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AppData, ThemeId } from '../types/app';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

const VALID_SECTIONS = [
  'dreamboard',
  'calendar',
  'manifestation',
  'goals',
  'todos',
  'finance',
  'wellness',
  'bloom',
] as const;

type SectionKey = (typeof VALID_SECTIONS)[number];

/** Save profile document cleanly matching DRAFT_firestore.rules */
export async function saveUserProfile(
  uid: string,
  nickname: string,
  theme: ThemeId,
  hasOnboarded: boolean,
) {
  const safeNick = (nickname.trim() || 'Dreamer').slice(0, 40);
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await setDoc(
        ref,
        {
          nickname: safeNick,
          theme,
          hasOnboarded,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } else {
      await setDoc(ref, {
        ownerId: uid,
        nickname: safeNick,
        theme,
        hasOnboarded,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/** Save a compact planner section document (stripping large base64 images from dreamboard to respect 1MB limit) */
export async function saveUserSection(
  uid: string,
  section: SectionKey,
  data: AppData,
) {
  const path = `users/${uid}/sections/${section}`;
  let payload: Record<string, unknown> = {};

  switch (section) {
    case 'dreamboard':
      payload = {
        items: data.dreamboard.map((item) => ({
          ...item,
          // Keep bundled paths & short URLs; keep data URIs strictly local in browser storage
          imageUrl:
            item.imageUrl && item.imageUrl.startsWith('data:') ? '' : item.imageUrl || '',
        })),
      };
      break;
    case 'calendar':
      payload = { events: data.calendar };
      break;
    case 'manifestation':
      payload = { ...data.manifestation };
      break;
    case 'goals':
      payload = { items: data.goals };
      break;
    case 'todos':
      payload = { items: data.todos };
      break;
    case 'finance':
      payload = { ...data.finance };
      break;
    case 'wellness':
      payload = { ...data.wellness };
      break;
    case 'bloom':
      payload = { ...data.bloom };
      break;
  }

  try {
    await setDoc(doc(db, 'users', uid, 'sections', section), {
      ownerId: uid,
      section,
      payload,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadUserCloudData(uid: string): Promise<Partial<AppData> | null> {
  const userPath = `users/${uid}`;
  try {
    const profileSnap = await getDoc(doc(db, 'users', uid));
    if (!profileSnap.exists()) return null;

    const profileData = profileSnap.data();
    const result: Partial<AppData> = {
      settings: {
        nickname: typeof profileData.nickname === 'string' ? profileData.nickname : 'Dreamer',
        theme: (profileData.theme as ThemeId) || 'feminine',
        hasOnboarded: Boolean(profileData.hasOnboarded ?? true),
        isGuest: false,
      },
    };

    const sectionSnaps = await Promise.all(
      VALID_SECTIONS.map(async (sec) => {
        const snap = await getDoc(doc(db, 'users', uid, 'sections', sec));
        return { sec, snap };
      }),
    );

    for (const { sec, snap } of sectionSnaps) {
      if (!snap.exists()) continue;
      const p = snap.data().payload as Record<string, unknown> | undefined;
      if (!p) continue;
      if (sec === 'dreamboard' && Array.isArray(p.items)) {
        result.dreamboard = p.items as AppData['dreamboard'];
      } else if (sec === 'calendar' && Array.isArray(p.events)) {
        result.calendar = p.events as AppData['calendar'];
      } else if (sec === 'manifestation') {
        result.manifestation = p as unknown as AppData['manifestation'];
      } else if (sec === 'goals' && Array.isArray(p.items)) {
        result.goals = p.items as AppData['goals'];
      } else if (sec === 'todos' && Array.isArray(p.items)) {
        result.todos = p.items as AppData['todos'];
      } else if (sec === 'finance') {
        result.finance = p as unknown as AppData['finance'];
      } else if (sec === 'wellness') {
        result.wellness = p as unknown as AppData['wellness'];
      } else if (sec === 'bloom') {
        result.bloom = p as unknown as AppData['bloom'];
      }
    }

    return result;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }
}
