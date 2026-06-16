import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAlbqj7Swa-T5_ta0u0gh0a3V3cDYTrMDM",
  authDomain: "agriessence-3d9aa.firebaseapp.com",
  projectId: "agriessence-3d9aa",
  storageBucket: "agriessence-3d9aa.firebasestorage.app",
  messagingSenderId: "841043864053",
  appId: "1:841043864053:web:ea4b68078fb70a7e90d8bc"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;