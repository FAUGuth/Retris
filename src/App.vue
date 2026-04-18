<template>
  <LoginScreen v-if="!currentUser" />
  <GameScreen v-else :user="currentUser" @logout="signOut" />
</template>

<script setup>
import LoginScreen from './components/LoginScreen.vue'
import GameScreen from './components/GameScreen.vue'
import { useAuth } from './composables/useAuth'

const { currentUser, signOut } = useAuth()
</script>
