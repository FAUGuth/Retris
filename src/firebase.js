import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyDlpBBKT01xG67LcBN579Y3TL_vEwuivvk',
  authDomain: 'retris-76b2e.firebaseapp.com',
  projectId: 'retris-76b2e',
  storageBucket: 'retris-76b2e.firebasestorage.app',
  messagingSenderId: '363209065008',
  appId: '1:363209065008:web:a2339565d0a1cb8be463f5',
  measurementId: 'G-MNQTFCQ6TN',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
