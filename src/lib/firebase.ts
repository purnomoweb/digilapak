import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  deleteDoc, 
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInAnonymously,
  User
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Template, Category, SeoConfig, ContactMessage } from '../types';

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
  return await signInWithPopup(auth, googleProvider);
};

export const loginAdminSession = async () => {
  try {
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }
  } catch (err) {
    console.warn('Firebase Anonymous Auth warning (non-fatal):', err);
  }
  return auth.currentUser;
};

export const logoutFirebase = async () => {
  return await firebaseSignOut(auth);
};

// Collections references
const TEMPLATES_COL = 'templates';
const CATEGORIES_COL = 'categories';
const SEO_COL = 'seoConfig';
const MESSAGES_COL = 'messages';

/**
 * Realtime listeners
 */
export const subscribeToTemplates = (onUpdate: (templates: Template[]) => void) => {
  return onSnapshot(collection(db, TEMPLATES_COL), (snapshot) => {
    const list: Template[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as Template);
    });
    // Sort by createdAt or salesCount
    list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    onUpdate(list);
  }, (err) => {
    console.error('Firestore templates subscription error:', err);
  });
};

export const subscribeToCategories = (onUpdate: (categories: Category[]) => void) => {
  return onSnapshot(collection(db, CATEGORIES_COL), (snapshot) => {
    const list: Category[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as Category);
    });
    onUpdate(list);
  }, (err) => {
    console.error('Firestore categories subscription error:', err);
  });
};

export const subscribeToSeoConfig = (onUpdate: (config: SeoConfig) => void) => {
  return onSnapshot(doc(db, SEO_COL, 'main'), (docSnap) => {
    if (docSnap.exists()) {
      onUpdate(docSnap.data() as SeoConfig);
    }
  }, (err) => {
    console.error('Firestore SEO subscription error:', err);
  });
};

export const subscribeToMessages = (onUpdate: (messages: ContactMessage[]) => void) => {
  return onSnapshot(collection(db, MESSAGES_COL), (snapshot) => {
    const list: ContactMessage[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as ContactMessage);
    });
    list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    onUpdate(list);
  }, (err) => {
    if (err.code === 'permission-denied') {
      // Access to messages is restricted to authenticated CMS Admin
      return;
    }
    console.error('Firestore messages subscription error:', err);
  });
};

/**
 * Data Sync / Save Functions
 */
export const syncTemplatesToFirestore = async (templates: Template[]) => {
  // Save each template to Firestore
  for (const tpl of templates) {
    await setDoc(doc(db, TEMPLATES_COL, tpl.id), tpl, { merge: true });
  }
};

export const saveTemplateDoc = async (template: Template) => {
  await setDoc(doc(db, TEMPLATES_COL, template.id), template, { merge: true });
};

export const deleteTemplateDoc = async (templateId: string) => {
  await deleteDoc(doc(db, TEMPLATES_COL, templateId));
};

export const syncCategoriesToFirestore = async (categories: Category[]) => {
  for (const cat of categories) {
    await setDoc(doc(db, CATEGORIES_COL, cat.id), cat, { merge: true });
  }
};

export const saveCategoryDoc = async (category: Category) => {
  await setDoc(doc(db, CATEGORIES_COL, category.id), category, { merge: true });
};

export const deleteCategoryDoc = async (categoryId: string) => {
  await deleteDoc(doc(db, CATEGORIES_COL, categoryId));
};

export const saveSeoConfigDoc = async (config: SeoConfig) => {
  await setDoc(doc(db, SEO_COL, 'main'), config, { merge: true });
};

export const saveMessageDoc = async (msg: ContactMessage) => {
  await setDoc(doc(db, MESSAGES_COL, msg.id), msg, { merge: true });
};

export const syncMessagesToFirestore = async (messages: ContactMessage[]) => {
  for (const msg of messages) {
    await setDoc(doc(db, MESSAGES_COL, msg.id), msg, { merge: true });
  }
};

export const deleteMessageDoc = async (messageId: string) => {
  await deleteDoc(doc(db, MESSAGES_COL, messageId));
};

/**
 * Seed initial data if Firestore database is empty on first boot
 */
export const initializeFirestoreSeed = async (
  initialTemplates: Template[],
  initialCategories: Category[],
  initialSeo: SeoConfig
) => {
  try {
    const templatesSnap = await getDocs(collection(db, TEMPLATES_COL));
    if (templatesSnap.empty && initialTemplates.length > 0) {
      console.log('Seeding initial templates to Firestore...');
      const batch = writeBatch(db);
      initialTemplates.forEach((tpl) => {
        batch.set(doc(db, TEMPLATES_COL, tpl.id), tpl);
      });
      await batch.commit();
    }

    const categoriesSnap = await getDocs(collection(db, CATEGORIES_COL));
    if (categoriesSnap.empty && initialCategories.length > 0) {
      console.log('Seeding initial categories to Firestore...');
      const batch = writeBatch(db);
      initialCategories.forEach((cat) => {
        batch.set(doc(db, CATEGORIES_COL, cat.id), cat);
      });
      await batch.commit();
    }

    const seoSnap = await getDocs(collection(db, SEO_COL));
    if (seoSnap.empty) {
      console.log('Seeding initial SEO config to Firestore...');
      await setDoc(doc(db, SEO_COL, 'main'), initialSeo);
    }
  } catch (err) {
    console.error('Error seeding initial Firestore data:', err);
  }
};
