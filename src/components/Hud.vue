<template>
  <div class="hud">
    <div class="user-info">
      <img v-if="user?.photoURL" :src="user.photoURL" class="avatar" />
      <span class="username">{{ user?.displayName?.split(' ')[0] ?? 'PLAYER' }}</span>
    </div>

    <div class="hud-panel">
      <div class="hud-label">SCORE</div>
      <div class="hud-value neon-text-cyan">{{ score.toString().padStart(7, '0') }}</div>
    </div>

    <div class="hud-panel">
      <div class="hud-label">LEVEL</div>
      <div class="hud-value neon-text-pink">{{ level }}</div>
    </div>

    <div class="hud-panel">
      <div class="hud-label">LINES</div>
      <div class="hud-value neon-text-green">{{ lines }}</div>
    </div>

    <div class="hud-panel">
      <div class="hud-label">NEXT</div>
      <canvas ref="nextCanvas" width="120" height="96" class="next-canvas"></canvas>
    </div>

    <div class="controls-hint">
      <div>← → MOVE</div>
      <div>↑ ROTATE</div>
      <div>↓ SOFT DROP</div>
      <div>SPC HARD DROP</div>
      <div>P PAUSE</div>
    </div>

    <button class="logout-btn" @click="$emit('logout')">LOGOUT</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  user: Object,
  score: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  lines: { type: Number, default: 0 },
})
defineEmits(['logout'])
const nextCanvas = ref(null)
defineExpose({ nextCanvas })
</script>
