import { ref } from 'vue'
import { GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'

const currentUser = ref(null)

onAuthStateChanged(auth, (user) => {
  currentUser.value = user
})

export function useAuth() {
  async function signIn() {
    const provider = new GoogleAuthProvider()
    await signInWithPopup(auth, provider)
  }

  async function signOut() {
    await firebaseSignOut(auth)
  }

  return { currentUser, signIn, signOut }
}
