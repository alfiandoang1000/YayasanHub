import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Connectivity check as per instructions
async function testConnection() {
  try {
    // We try to fetch a dummy doc just to check if the firebase setup is correct
    await getDocFromServer(doc(db, 'system', 'health'));
  } catch (error: any) {
    if (error?.message?.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

testConnection();

// Simple Anonymous Auth wrapper for PIN login
export const ensureAuthenticated = async () => {
  if (!auth.currentUser) {
    return await signInAnonymously(auth);
  }
  return auth.currentUser;
};
