import { ref } from 'vue'
import {
  doc, getDoc, setDoc, collection, query,
  orderBy, limit, getDocs, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'

export function useScores() {
  const leaderboard = ref([])

  async function saveScore(user, newScore) {
    const ref = doc(db, 'scores', user.uid)
    const snap = await getDoc(ref)
    const existing = snap.exists() ? snap.data().highScore : 0
    if (newScore > existing) {
      await setDoc(ref, {
        displayName: user.displayName,
        photoURL: user.photoURL,
        highScore: newScore,
        updatedAt: serverTimestamp(),
      })
      return true
    }
    return false
  }

  async function loadLeaderboard() {
    const q = query(collection(db, 'scores'), orderBy('highScore', 'desc'), limit(10))
    const snap = await getDocs(q)
    leaderboard.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
  }

  return { leaderboard, saveScore, loadLeaderboard }
}
