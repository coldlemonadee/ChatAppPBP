// firebase.ts
import { initializeApp } from "firebase/app";
// 1. Tambahkan import initializeAuth dan getReactNativePersistence
import {
  initializeAuth,
  getReactNativePersistence,
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

// 2. Import AsyncStorage yang baru diinstall
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

import {    
  getFirestore,
  Firestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  CollectionReference,
  DocumentData,
} from "firebase/firestore";
import {
  getStorage,
  FirebaseStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";

// --- CONFIG PUNYAMU ---
const firebaseConfig = {
  apiKey: "AIzaSyAn2jnLXMEnxFKrrB6xANn4V-GNwXqyePo",
  authDomain: "chatapppbp-e6625.firebaseapp.com",
  projectId: "chatapppbp-e6625",
  storageBucket: "chatapppbp-e6625.firebasestorage.app",
  messagingSenderId: "622308117492",
  appId: "1:622308117492:web:6176b383fb28cc6e2387a1",
};

// Init app
const app = initializeApp(firebaseConfig);

// 3. GANTI bagian ini:
// const auth: Auth = getAuth(app); // <--- INI YANG BIKIN ERROR

// MENJADI seperti ini:
const auth: Auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

// Firestore
const db: Firestore = getFirestore(app);
const messagesCollection: CollectionReference<DocumentData> = collection(
  db,
  "messages"
);

// Storage
const storage: FirebaseStorage = getStorage(app);

export {
  auth,
  db,
  storage,
  messagesCollection,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  ref,
  uploadBytes,
  getDownloadURL,
};