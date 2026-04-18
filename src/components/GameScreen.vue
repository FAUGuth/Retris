<template>
  <div class="game-screen">
    <Hud
      ref="hud"
      :user="user"
      :score="score"
      :level="level"
      :lines="lines"
      @logout="$emit('logout')"
    />

    <div class="canvas-wrapper crt-screen">
      <canvas
        ref="gameCanvas"
        :width="COLS * CELL"
        :height="ROWS * CELL"
        class="game-canvas"
      ></canvas>
    </div>

    <Leaderboard :leaderboard="leaderboard" :current-user-id="user?.uid" />
  </div>

  <div class="mobile-controls">
    <button class="ctrl-btn" @touchstart.prevent="dispatch('ArrowLeft')">◄</button>
    <div class="ctrl-col">
      <button class="ctrl-btn" @touchstart.prevent="dispatch('ArrowUp')">▲</button>
      <button class="ctrl-btn" @touchstart.prevent="dispatch('ArrowDown')">▼</button>
    </div>
    <button class="ctrl-btn" @touchstart.prevent="dispatch('ArrowRight')">►</button>
    <button class="ctrl-btn ctrl-drop" @touchstart.prevent="dispatch(' ')">DROP</button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import Hud from './Hud.vue'
import Leaderboard from './Leaderboard.vue'
import { useTetris } from '../composables/useTetris'
import { useScores } from '../composables/useScores'

const COLS = 10
const ROWS = 20
const CELL = 30

const props = defineProps({
  user: { type: Object, required: true },
})
defineEmits(['logout'])

const hud = ref(null)
const gameCanvas = ref(null)

const { leaderboard, saveScore, loadLeaderboard } = useScores()

// reactive refs that useTetris will read via .value
const nextCanvasRef = ref(null)

let tetris = null
const score = ref(0)
const level = ref(1)
const lines = ref(0)

onMounted(async () => {
  await loadLeaderboard()

  // Wait one tick for child components to render
  await nextTick()
  nextCanvasRef.value = hud.value?.nextCanvas?.value ?? hud.value?.nextCanvas ?? null

  tetris = useTetris(gameCanvas, nextCanvasRef)

  // sync reactive values
  watch(tetris.score, v => { score.value = v })
  watch(tetris.level, v => { level.value = v })
  watch(tetris.lines, v => { lines.value = v })

  watch(tetris.gameOver, async (over) => {
    if (over && props.user) {
      await saveScore(props.user, tetris.score.value)
      await loadLeaderboard()
    }
  })

  tetris.start()
})

function dispatch(key) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
}
</script>
