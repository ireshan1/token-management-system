import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAv6VKauzIjmCU7l_LCc98lX2W2dFhiKig",
  authDomain: "token-management-system-e7c9c.firebaseapp.com",
  projectId: "token-management-system-e7c9c",
  storageBucket: "token-management-system-e7c9c.firebasestorage.app",
  messagingSenderId: "735182740315",
  appId: "1:735182740315:web:2c88c34e910be67e33587e"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
