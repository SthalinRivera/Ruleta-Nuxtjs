<template>
  <div class="relative h-full w-full flex flex-col justify-between px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] select-none">
    <!-- Minimal Floating Top HUD -->
    <header class="flex items-center justify-between gap-2 z-20 shrink-0">
      <div class="flex items-center gap-2">
        <NuxtLink
          to="/"
          @click="tapSound"
          class="hud-pill w-10 h-10 flex items-center justify-center"
          aria-label="Inicio"
          title="Inicio"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4.5 h-4.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </NuxtLink>

        <button
          type="button"
          @click="openPlayersSheet"
          class="hud-pill h-10 px-3.5 inline-flex items-center gap-2 text-xs font-bold"
          aria-label="Ver o agregar jugadores"
        >
          <span class="w-2 h-2 rounded-full bg-brass-300"></span>
          <span>{{ store.players.length }}</span>
          <span class="text-[#aebfb8] font-medium">
            {{ store.players.length === 1 ? 'jugador' : 'jugadores' }}
          </span>
        </button>
      </div>

      <div class="flex items-center gap-2">
        <NuxtLink
          to="/questions"
          @click="tapSound"
          class="hud-pill h-10 px-3 inline-flex items-center gap-1.5 text-xs font-semibold"
          title="Preguntas y retos"
          aria-label="Preguntas y retos"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="w-4 h-4 text-brass-300">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 0 1 .778-.332 48.294 48.294 0 0 0 5.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
          </svg>
          <span class="hidden sm:inline">Retos</span>
        </NuxtLink>

        <button
          type="button"
          @click="toggleSoundWithFeedback"
          class="hud-pill w-10 h-10 flex items-center justify-center"
          :class="{ 'border-brass-400/50 text-brass-200': store.soundEnabled, 'text-[#7f978d]': !store.soundEnabled }"
          :aria-label="store.soundEnabled ? 'Silenciar sonido' : 'Activar sonido'"
          :title="store.soundEnabled ? 'Silenciar' : 'Activar sonido'"
        >
          <svg
            v-if="store.soundEnabled"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.9"
            stroke="currentColor"
            class="w-4.5 h-4.5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
          </svg>
          <svg
            v-else
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.9"
            stroke="currentColor"
            class="w-4.5 h-4.5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
          </svg>
        </button>
      </div>
    </header>

    <!-- Full-Screen Center Stage Wheel -->
    <main
      class="flex-1 min-h-0 flex flex-col items-center justify-center transition-all duration-300 ease-out"
      :class="isPlayersOpen ? 'scale-[0.74] -translate-y-[16%] sm:scale-[0.8] sm:-translate-y-[12%]' : 'scale-100 translate-y-0'"
    >
      <SpinnerWheel
        ref="wheelRef"
        size="full"
        :show-last-winner-badge="false"
      />
    </main>

    <!-- Ultra-clean Bottom Thumb-Zone Controls -->
    <footer
      v-show="!isPlayersOpen"
      class="z-20 shrink-0 w-full max-w-sm mx-auto flex items-center gap-2.5"
    >
      <!-- Players / Add live sheet trigger -->
      <button
        type="button"
        @click="openPlayersSheet"
        class="hud-pill h-[52px] w-[52px] shrink-0 flex flex-col items-center justify-center gap-0.5 text-brass-200 active:scale-95 transition"
        aria-label="Agregar jugadores"
        title="Agregar jugadores"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
        </svg>
        <span class="text-[9px] font-bold uppercase tracking-wider text-[#aec2b9]">Gente</span>
      </button>

      <!-- Primary Thumb-Sized SPIN Button -->
      <button
        type="button"
        @click="triggerSpin"
        :disabled="isWheelSpinning || store.players.length < 2"
        class="btn-brass h-[52px] flex-1 rounded-full text-base tracking-wide inline-flex items-center justify-center gap-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="2.4"
          stroke="currentColor"
          class="w-5 h-5"
          :class="{ 'animate-spin': isWheelSpinning }"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
        </svg>
        <span>{{ isWheelSpinning ? 'Girando…' : store.players.length < 2 ? 'Agrega 2+' : 'GIRAR' }}</span>
      </button>

      <!-- Shuffle Colors quick action -->
      <button
        type="button"
        @click="shuffleColorsWithSound"
        :disabled="store.players.length === 0 || isWheelSpinning"
        class="hud-pill h-[52px] w-[52px] shrink-0 flex flex-col items-center justify-center gap-0.5 text-brass-200 disabled:opacity-40 active:scale-95 transition"
        aria-label="Cambiar colores"
        title="Cambiar colores"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402M6.75 21A3.75 3.75 0 0 1 3 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 0 0 3.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008Z" />
        </svg>
        <span class="text-[9px] font-bold uppercase tracking-wider text-[#aec2b9]">Color</span>
      </button>
    </footer>

    <!-- Live Bottom Sheet for Adding Players WHILE Watching the Full-Screen Wheel Above -->
    <transition name="sheet-up">
      <div
        v-if="isPlayersOpen"
        class="fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:flex sm:justify-center pointer-events-none"
      >
        <div class="pointer-events-auto w-full sm:max-w-md max-h-[46dvh] overflow-y-auto rounded-[1.75rem] shadow-2xl border border-brass-400/30 bg-felt-950/92 backdrop-blur-xl relative">
          <!-- Sheet Header Controls -->
          <div class="sticky top-0 z-10 flex items-center justify-between px-4 pt-3 pb-2 bg-felt-950/95 border-b border-white/10">
            <button
              type="button"
              @click="toggleRemoveWithSound"
              class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border transition"
              :class="store.removeWinnerAfterSpin
                ? 'bg-rose-500/18 border-rose-400/40 text-rose-200'
                : 'bg-white/5 border-white/10 text-[#9eb3aa]'"
            >
              <span class="w-1.5 h-1.5 rounded-full" :class="store.removeWinnerAfterSpin ? 'bg-rose-400' : 'bg-[#6e857b]'"></span>
              {{ store.removeWinnerAfterSpin ? 'Quitar al salir: Sí' : 'Quitar al salir: No' }}
            </button>

            <button
              type="button"
              @click="closePlayersSheet"
              class="btn-brass h-8 px-4 rounded-full text-xs font-bold"
            >
              Listo
            </button>
          </div>

          <div class="p-2">
            <AddPlayerForm />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import {
  playShuffleColors,
  playUiTap,
  unlockAudio,
} from '@/composables/useWheelSound';

definePageMeta({
  layout: 'fullscreen',
});

const store = useGameStore();
const wheelRef = ref<{ spin: () => void; spinning: boolean } | null>(null);
const isPlayersOpen = ref(false);

const isWheelSpinning = computed(() => Boolean(wheelRef.value?.spinning));

const tapSound = () => {
  unlockAudio();
  if (store.soundEnabled) playUiTap();
};

const openPlayersSheet = () => {
  tapSound();
  isPlayersOpen.value = true;
};

const closePlayersSheet = () => {
  tapSound();
  store.setPreviewPlayerName('');
  isPlayersOpen.value = false;
};

const triggerSpin = () => {
  isPlayersOpen.value = false;
  wheelRef.value?.spin();
};

const shuffleColorsWithSound = () => {
  unlockAudio();
  store.shuffleAllColors();
  if (store.soundEnabled) playShuffleColors();
};

const toggleSoundWithFeedback = () => {
  store.toggleSound();
  if (store.soundEnabled) {
    unlockAudio();
    playUiTap();
  }
};

const toggleRemoveWithSound = () => {
  store.toggleRemoveWinner();
  tapSound();
};
</script>

<style scoped>
.hud-pill {
  background: rgba(10, 22, 18, 0.72);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(212, 169, 66, 0.24);
  border-radius: 9999px;
  color: #f7f3ea;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 245, 210, 0.12);
}

.hud-pill:hover:not(:disabled) {
  background: rgba(18, 40, 32, 0.86);
  border-color: rgba(245, 223, 160, 0.45);
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.sheet-up-enter-active,
.sheet-up-leave-active {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
}

.sheet-up-enter-from,
.sheet-up-leave-to {
  transform: translateY(105%);
  opacity: 0;
}
</style>