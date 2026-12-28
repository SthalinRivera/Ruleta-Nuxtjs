<template>
  <div class="casino-panel rounded-2xl p-4 sm:p-5">
    <!-- Header -->
    <div class="flex items-center justify-between gap-3 mb-3.5">
      <div>
        <h2 class="font-display text-xl sm:text-2xl font-semibold text-ivory tracking-tight leading-tight">
          Jugadores
        </h2>
        <p class="text-xs text-[#9eb3aa] mt-0.5">
          {{ players.length }} {{ players.length === 1 ? 'participante en la ruleta' : 'participantes en la ruleta' }}
        </p>
      </div>

      <!-- Auto-add toggle -->
      <button
        type="button"
        @click="store.toggleAutoAdd()"
        class="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition border"
        :class="store.autoAddEnabled
          ? 'bg-brass-400/15 border-brass-400/45 text-brass-200'
          : 'bg-felt-950/60 border-white/10 text-[#9eb3aa] hover:border-brass-400/30'"
        title="Al activarlo, el jugador se agrega solo tras dejar de escribir"
      >
        <span
          class="w-6 h-3.5 rounded-full relative transition-colors flex items-center"
          :class="store.autoAddEnabled ? 'bg-brass-400' : 'bg-white/20'"
        >
          <span
            class="w-2.5 h-2.5 rounded-full bg-felt-950 shadow transition-transform absolute"
            :class="store.autoAddEnabled ? 'translate-x-3' : 'translate-x-0.5'"
          ></span>
        </span>
        <span>Auto</span>
      </button>
    </div>

    <!-- Live Input with auto-assigned color dot & auto-add countdown bar -->
    <div class="relative mb-2">
      <div class="flex items-stretch gap-2">
        <div class="relative flex-1">
          <!-- Clickable auto color swatch preview -->
          <button
            type="button"
            @click="store.cyclePreviewColor()"
            class="absolute left-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 border-ivory/80 shadow-md transition-transform hover:scale-110 active:scale-95 z-10"
            :style="{ backgroundColor: store.previewColor }"
            title="Color automático — haz clic para cambiarlo"
            aria-label="Cambiar color del próximo jugador"
          ></button>

          <input
            ref="nameInput"
            v-model="newPlayer"
            type="text"
            maxlength="24"
            placeholder="Escribe un nombre (vista previa en vivo)…"
            class="casino-input w-full pl-11 pr-3 py-3 rounded-xl text-sm font-medium"
            @input="handleInput"
            @keydown.enter.prevent="commitInput"
            @keydown.escape="cancelAutoAdd"
            @paste="handlePaste"
          />

          <!-- Thin auto-add countdown progress line -->
          <div
            v-if="autoProgress > 0"
            class="absolute left-2 right-2 bottom-0.5 h-[2.5px] rounded-full overflow-hidden bg-white/10"
          >
            <div
              class="h-full rounded-full transition-[width] duration-75 ease-linear"
              :style="{ width: `${autoProgress}%`, backgroundColor: store.previewColor }"
            ></div>
          </div>
        </div>

        <button
          type="button"
          @click="commitInput"
          :disabled="!canAddManually"
          class="btn-brass px-4 rounded-xl flex items-center justify-center shrink-0"
          aria-label="Agregar jugador"
          title="Agregar jugador ahora"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.4" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </button>
      </div>

      <!-- Subtle live status feedback -->
      <div class="flex items-center justify-between min-h-[20px] mt-1.5 px-1 text-[11px]">
        <span v-if="duplicateWarning" class="text-amber-300 font-medium">
          Ese nombre ya está en la ruleta
        </span>
        <span v-else-if="autoAddCounting" class="text-brass-200/90 font-medium flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full animate-pulse" :style="{ backgroundColor: store.previewColor }"></span>
          Viéndose en la ruleta — se agregará solo…
        </span>
        <span v-else-if="newPlayer.trim().length > 0" class="text-brass-200/80 flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: store.previewColor }"></span>
          Vista previa activa · presiona Enter o +
        </span>
        <span v-else class="text-[#7f978d]">
          Puedes pegar varios separados por coma
        </span>

        <span v-if="addedToast" class="text-emerald-300 font-semibold">
          ¡Agregado!
        </span>
      </div>
    </div>

    <!-- Quick palette & list actions -->
    <div class="flex items-center justify-between gap-2 mb-3 pt-2 border-t border-white/10">
      <button
        type="button"
        @click="handleShuffleColors"
        :disabled="players.length === 0"
        class="btn-felt text-xs font-semibold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-3.5 h-3.5 text-brass-300">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402M6.75 21A3.75 3.75 0 0 1 3 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 0 0 3.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008Z" />
        </svg>
        Cambiar colores
      </button>

      <div class="flex items-center gap-2">
        <button
          v-if="players.length === 0"
          type="button"
          @click="store.restoreDefaultPlayers()"
          class="text-xs font-semibold text-brass-200 hover:text-brass-100 px-2 py-1 transition"
        >
          Cargar ejemplo
        </button>
        <button
          v-else
          type="button"
          @click="store.clearPlayers()"
          class="text-xs font-medium text-[#9eb3aa] hover:text-rose-300 px-2 py-1 transition"
        >
          Limpiar todo
        </button>
      </div>
    </div>

    <!-- Player list -->
    <div v-if="players.length > 0" class="max-h-[280px] sm:max-h-[340px] overflow-y-auto pr-1">
      <TransitionGroup name="list-item" tag="ul" class="space-y-2">
        <li
          v-for="player in players"
          :key="player.id"
          class="group flex items-center justify-between gap-2.5 py-2 px-3 rounded-xl bg-felt-950/55 border border-white/[0.06] hover:border-brass-400/30 transition"
          :class="{ 'ring-1 ring-brass-300/60 bg-felt-800/70': store.selectedPlayerId === player.id }"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <!-- Clickable color swatch to change player's slice color -->
            <button
              type="button"
              @click="handleCyclePlayerColor(player.id)"
              class="w-4 h-4 rounded-full shrink-0 border border-ivory/70 shadow transition-transform hover:scale-125 active:scale-95"
              :style="{ backgroundColor: player.color }"
              :title="`Cambiar color de ${player.name}`"
              :aria-label="`Cambiar color de ${player.name}`"
            ></button>

            <span class="text-sm font-semibold text-ivory truncate">
              {{ player.name }}
            </span>

            <span
              v-if="player.wins > 0"
              class="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-brass-400/18 text-brass-200 border border-brass-400/25 shrink-0"
              title="Veces seleccionado"
            >
              {{ player.wins }}×
            </span>
          </div>

          <button
            type="button"
            @click="handleRemovePlayer(player.id)"
            class="p-1.5 rounded-lg text-[#7f978d] hover:text-rose-300 hover:bg-rose-500/15 transition opacity-80 group-hover:opacity-100"
            :aria-label="`Eliminar a ${player.name}`"
            :title="`Eliminar a ${player.name}`"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </li>
      </TransitionGroup>
    </div>

    <div
      v-else
      class="text-center py-6 px-4 rounded-xl border border-dashed border-brass-400/25 bg-felt-950/35"
    >
      <p class="text-sm text-ivory/80 font-medium">Aún no hay jugadores</p>
      <p class="text-xs text-[#8ea59c] mt-1">
        Escribe un nombre arriba y verás aparecer su casilla en la ruleta al instante.
      </p>
    </div>

    <p v-if="players.length > 0" class="text-[11px] text-[#7f978d] mt-3 text-center">
      Toca el círculo de color de cualquier jugador para cambiar su gajo.
    </p>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onUnmounted } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import {
  playAddPop,
  playShuffleColors,
  playRemovePlayer,
  playUiTap,
} from '@/composables/useWheelSound';

const store = useGameStore();
const newPlayer = ref('');
const nameInput = ref<HTMLInputElement | null>(null);
const autoProgress = ref(0);
const autoAddCounting = ref(false);
const addedToast = ref(false);

const AUTO_ADD_DELAY_MS = 1450;
let autoTimer: ReturnType<typeof setInterval> | null = null;
let toastTimer: ReturnType<typeof setTimeout> | null = null;
let autoStartTime = 0;

const players = computed(() => store.players);

const duplicateWarning = computed(() => {
  const trimmed = newPlayer.value.trim().toLowerCase();
  if (!trimmed || trimmed.includes(',')) return false;
  return store.players.some(p => p.name.toLowerCase() === trimmed);
});

const canAddManually = computed(() => {
  const trimmed = newPlayer.value.trim();
  return trimmed.length > 0 && !duplicateWarning.value;
});

const showAddedToast = () => {
  addedToast.value = true;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    addedToast.value = false;
  }, 1200);
};

const clearAutoTimer = () => {
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
  }
  autoProgress.value = 0;
  autoAddCounting.value = false;
};

const scheduleAutoAdd = () => {
  clearAutoTimer();
  const trimmed = newPlayer.value.trim();
  if (!store.autoAddEnabled || trimmed.length < 2 || duplicateWarning.value || trimmed.includes(',')) {
    return;
  }

  autoAddCounting.value = true;
  autoStartTime = performance.now();
  autoTimer = setInterval(() => {
    const elapsed = performance.now() - autoStartTime;
    const pct = Math.min(100, (elapsed / AUTO_ADD_DELAY_MS) * 100);
    autoProgress.value = pct;
    if (elapsed >= AUTO_ADD_DELAY_MS) {
      clearAutoTimer();
      commitInput();
    }
  }, 40);
};

const handleInput = () => {
  // Commit immediately when user types a comma delimiter
  if (newPlayer.value.includes(',')) {
    commitInput();
    return;
  }
  store.setPreviewPlayerName(newPlayer.value);
  scheduleAutoAdd();
};

const handlePaste = (e: ClipboardEvent) => {
  const pasted = e.clipboardData?.getData('text') || '';
  if (pasted.includes(',') || pasted.includes('\n')) {
    e.preventDefault();
    const added = store.addMultiplePlayers(pasted);
    if (added.length > 0) {
      newPlayer.value = '';
      clearAutoTimer();
      showAddedToast();
      if (store.soundEnabled) playAddPop();
    }
  }
};

const commitInput = () => {
  clearAutoTimer();
  const raw = newPlayer.value.trim();
  if (!raw) return;

  if (raw.includes(',') || raw.includes('\n')) {
    const added = store.addMultiplePlayers(raw);
    if (added.length > 0) {
      newPlayer.value = '';
      store.setPreviewPlayerName('');
      showAddedToast();
      if (store.soundEnabled) playAddPop();
    }
    return;
  }

  if (duplicateWarning.value) return;

  const added = store.addPlayer(raw);
  if (added) {
    newPlayer.value = '';
    showAddedToast();
    if (store.soundEnabled) playAddPop();
    nameInput.value?.focus();
  }
};

const cancelAutoAdd = () => {
  clearAutoTimer();
  newPlayer.value = '';
  store.setPreviewPlayerName('');
};

const handleCyclePlayerColor = (id: string) => {
  store.cyclePlayerColor(id);
  if (store.soundEnabled) playUiTap();
};

const handleRemovePlayer = (id: string) => {
  store.removePlayer(id);
  if (store.soundEnabled) playRemovePlayer();
};

const handleShuffleColors = () => {
  store.shuffleAllColors();
  if (store.soundEnabled) playShuffleColors();
};

onUnmounted(() => {
  clearAutoTimer();
  if (toastTimer) clearTimeout(toastTimer);
  store.setPreviewPlayerName('');
});
</script>
