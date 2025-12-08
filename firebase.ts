// firebase.ts
import { initializeApp } from "firebase/app";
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

// CONFIG punyamu
const firebaseConfig = {
  apiKey: "AIzaSyAn2jnLXMEnxFKrrB6xANn4V-GNwXqyePo",
  authDomain: "chatapppbp-e6625.firebaseapp.com",
  projectId: "chatapppbp-e6625",
  storageBucket: "chatapppbp-e6625.firebasestorage.app",
  messagingSenderId: "622308117492",
  appId: "1:622308117492:web:6176b383fb28cc6e2387a1",
};

const app = initializeApp(firebaseConfig);

// Firestore
const db: Firestore = getFirestore(app);
const messagesCollection: CollectionReference<DocumentData> = collection(
  db,
  "messages"
);

export {
  db,
  messagesCollection,
  // helpers Firestore
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
};
