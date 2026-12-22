<template>
  <section class="max-w-6xl mx-auto px-4 sm:px-6 pt-3 pb-4">
    <!-- Subtle page title -->
    <div class="text-center lg:text-left mb-3 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-2">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-bold text-ivory tracking-tight">
          Mesa de Ruleta
        </h1>
        <p class="text-xs sm:text-sm text-[#9eb3aa] mt-0.5">
          Escribe un nombre para verlo aparecer al instante en la ruleta con su propio color.
        </p>
      </div>

      <!-- Eliminate-winner toggle -->
      <div class="flex items-center justify-center lg:justify-end gap-2">
        <button
          type="button"
          @click="store.toggleRemoveWinner()"
          class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition"
          :class="store.removeWinnerAfterSpin
            ? 'bg-rose-500/15 border-rose-400/40 text-rose-200'
            : 'bg-felt-950/55 border-white/10 text-[#9eb3aa] hover:border-brass-400/30'"
        >
          <span
            class="w-2 h-2 rounded-full"
            :class="store.removeWinnerAfterSpin ? 'bg-rose-400' : 'bg-[#6e857b]'"
          ></span>
          {{ store.removeWinnerAfterSpin ? 'Eliminar al salir: Sí' : 'Eliminar al salir: No' }}
        </button>
      </div>
    </div>

    <!-- Main 2-column stage: Real wheel + Live player adder side-by-side -->
    <div class="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      <!-- Wheel column -->
      <div class="lg:col-span-7 flex flex-col items-center">
        <SpinnerWheel ref="wheelRef" size="lg" />

        <div class="mt-5 flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
          <button
            type="button"
            @click="triggerSpin"
            :disabled="isWheelSpinning || store.players.length < 2"
            class="btn-brass flex-1 min-w-[180px] py-3.5 px-7 rounded-full text-sm sm:text-base inline-flex items-center justify-center gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="2.2"
              stroke="currentColor"
              class="w-5 h-5"
              :class="{ 'animate-spin': isWheelSpinning }"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            {{ isWheelSpinning ? 'Girando…' : 'Girar ruleta' }}
          </button>

          <button
            type="button"
            @click="store.shuffleAllColors()"
            :disabled="store.players.length === 0 || isWheelSpinning"
            class="btn-felt py-3.5 px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
            title="Asignar nuevos colores a todos los gajos"
          >
            Colores
          </button>
        </div>

        <p v-if="store.players.length < 2" class="text-xs text-brass-200/80 mt-3 text-center">
          Agrega al menos 2 jugadores para poder girar la ruleta.
        </p>
      </div>

      <!-- Live player adder + recent winner history column -->
      <div class="lg:col-span-5 space-y-4">
        <AddPlayerForm />

        <!-- Recent winners history -->
        <div v-if="store.spinHistory.length > 0" class="casino-panel rounded-2xl p-4">
          <div class="flex items-center justify-between mb-2.5">
            <h3 class="text-xs font-bold uppercase tracking-[0.18em] text-brass-300">
              Historial reciente
            </h3>
            <button
              type="button"
              @click="store.clearHistory()"
              class="text-[11px] text-[#8ea59c] hover:text-ivory transition"
            >
              Limpiar
            </button>
          </div>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="item in store.spinHistory.slice(0, 8)"
              :key="item.id"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-felt-950/65 border border-white/10 text-ivory"
            >
              <span
                class="w-2.5 h-2.5 rounded-full shrink-0"
                :style="{ backgroundColor: item.playerColor }"
              ></span>
              {{ item.playerName }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';

const store = useGameStore();
const wheelRef = ref<{ spin: () => void; spinning: boolean } | null>(null);

const isWheelSpinning = computed(() => Boolean(wheelRef.value?.spinning));

const triggerSpin = () => {
  wheelRef.value?.spin();
};
</script>