<template>
  <div class="canvas-wrapper crt-screen">
    <canvas ref="gameCanvas" :width="COLS * CELL" :height="ROWS * CELL" class="game-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useTetris } from '../composables/useTetris'

const COLS = 10
const ROWS = 20
const CELL = 30

const props = defineProps({
  nextCanvasRef: { type: Object, default: null },
  user: { type: Object, default: null },
})

const emit = defineEmits(['game-over', 'score-update'])

const gameCanvas = ref(null)

// Exposed so GameScreen can access the tetris state
const tetris = ref(null)

onMounted(() => {
  tetris.value = useTetris(gameCanvas, props.nextCanvasRef)
})

watch(() => props.nextCanvasRef, (val) => {
  if (val && gameCanvas.value && !tetris.value) {
    tetris.value = useTetris(gameCanvas, props.nextCanvasRef)
  }
})

function start() {
  tetris.value?.start()
}

function reset() {
  tetris.value?.reset()
}

defineExpose({ gameCanvas, start, reset, tetris })
</script>
