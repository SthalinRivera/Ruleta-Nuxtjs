<template>
  <header class="sticky top-0 z-30 w-full backdrop-blur-md bg-felt-950/65 border-b border-brass-400/15 pt-[env(safe-area-inset-top)]">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
      <NuxtLink to="/" class="flex items-center gap-2.5 group">
        <span class="w-8 h-8 rounded-full bg-gradient-to-br from-brass-200 via-brass-400 to-brass-700 p-[2px] shadow-md">
          <span class="w-full h-full rounded-full bg-felt-950 flex items-center justify-center">
            <svg viewBox="0 0 24 24" class="w-4 h-4 text-brass-300 group-hover:rotate-45 transition-transform duration-500" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
              <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
            </svg>
          </span>
        </span>
        <div class="leading-none">
          <span class="font-display text-base sm:text-lg font-semibold tracking-tight text-ivory">
            Ruleta Real
          </span>
          <span class="hidden sm:block text-[10px] uppercase tracking-[0.2em] text-brass-300/80 mt-0.5">
            Verdad o Reto
          </span>
        </div>
      </NuxtLink>

      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="handleToggleSound"
          class="btn-felt h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold"
          :title="store.soundEnabled ? 'Silenciar efectos' : 'Activar efectos de sonido'"
          :aria-label="store.soundEnabled ? 'Silenciar sonido' : 'Activar sonido'"
        >
          <svg
            v-if="store.soundEnabled"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.8"
            stroke="currentColor"
            class="w-4 h-4 text-brass-300"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
          </svg>
          <svg
            v-else
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.8"
            stroke="currentColor"
            class="w-4 h-4 text-[#8ea59c]"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
          </svg>
          <span class="hidden sm:inline">{{ store.soundEnabled ? 'Sonido' : 'Silencio' }}</span>
        </button>

        <NuxtLink
          v-if="$route.path !== '/game'"
          to="/game"
          class="btn-brass h-9 px-3.5 rounded-full inline-flex items-center text-xs font-bold"
        >
          Jugar
        </NuxtLink>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useGameStore } from '@/stores/gameStore';
import { playUiTap, unlockAudio } from '@/composables/useWheelSound';

const store = useGameStore();

const handleToggleSound = () => {
  store.toggleSound();
  if (store.soundEnabled) {
    unlockAudio();
    playUiTap();
  }
};
</script>