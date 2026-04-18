<template>
  <div class="leaderboard">
    <h2 class="lb-title neon-text-yellow">HIGH SCORES</h2>
    <div v-if="leaderboard.length === 0" class="lb-empty">NO SCORES YET</div>
    <ol class="lb-list">
      <li
        v-for="(entry, i) in leaderboard"
        :key="entry.id"
        class="lb-entry"
        :class="{ 'lb-current': entry.id === currentUserId }"
      >
        <span class="lb-rank">{{ (i + 1).toString().padStart(2, '0') }}</span>
        <img v-if="entry.photoURL" :src="entry.photoURL" class="lb-avatar" />
        <span class="lb-name">{{ entry.displayName?.split(' ')[0] ?? '???' }}</span>
        <span class="lb-score">{{ entry.highScore?.toLocaleString() }}</span>
      </li>
    </ol>
  </div>
</template>

<script setup>
defineProps({
  leaderboard: { type: Array, default: () => [] },
  currentUserId: { type: String, default: null },
})
</script>
