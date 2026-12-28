<template>
  <transition name="fade-scale">
    <div
      v-if="isVisible"
      class="fixed inset-0 bg-felt-950/92 backdrop-blur-lg flex items-end sm:items-center justify-center z-[60] p-3 sm:p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      @click.self="closeModal"
    >
      <!-- Result feedback splash (¡Cumplido! / No cumplió) -->
      <div
        v-if="resultState"
        class="casino-panel relative w-full max-w-sm rounded-[2rem] p-8 text-center overflow-hidden"
        :class="resultState === 'passed' ? 'result-passed' : 'result-failed'"
      >
        <div
          class="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-4xl shadow-2xl mb-4"
          :class="resultState === 'passed'
            ? 'bg-emerald-500/25 border-2 border-emerald-300 text-emerald-200'
            : 'bg-rose-500/25 border-2 border-rose-300 text-rose-200'"
        >
          {{ resultState === 'passed' ? '✓' : '✕' }}
        </div>
        <h3 class="font-display text-3xl font-bold text-ivory">
          {{ resultState === 'passed' ? '¡Cumplido!' : 'No cumplió' }}
        </h3>
        <p class="text-sm text-[#aec2b9] mt-2">
          {{
            resultState === 'passed'
              ? `¡Bien hecho${player ? ', ' + player : ''}!`
              : `A la siguiente no te salvas${player ? ', ' + player : ''}`
          }}
        </p>
      </div>

      <!-- Active question card -->
      <div
        v-else
        class="casino-panel relative w-full max-w-sm rounded-[2rem] p-6 sm:p-7 overflow-hidden"
      >
        <div
          class="absolute top-0 left-0 right-0 h-1.5"
          :class="type === 'verdad' ? 'bg-emerald-500' : 'bg-rose-600'"
        ></div>

        <button
          type="button"
          @click="closeModal"
          class="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 text-[#b7c7c0] hover:text-ivory flex items-center justify-center transition active:scale-90"
          aria-label="Cerrar"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div class="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4 sm:hidden"></div>

        <div class="flex items-center gap-2 mb-4 pr-10">
          <span
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shrink-0"
            :class="type === 'verdad'
              ? 'bg-emerald-500/18 text-emerald-200 border-emerald-400/35'
              : 'bg-rose-500/18 text-rose-200 border-rose-400/35'"
          >
            {{ type === 'verdad' ? '😇 Verdad' : '🔥 Reto' }}
          </span>
          <span v-if="player" class="inline-flex items-center gap-1.5 text-xs text-[#aec2b9] font-medium truncate">
            <span
              class="w-2.5 h-2.5 rounded-full shrink-0"
              :style="{ backgroundColor: playerColor || '#d4a942' }"
            ></span>
            <strong class="text-ivory truncate">{{ player }}</strong>
          </span>
        </div>

        <p class="font-display text-2xl sm:text-[1.6rem] leading-snug text-ivory min-h-[110px] flex items-center">
          {{ question }}
        </p>

        <!-- Timer progress bar -->
        <div class="mt-6">
          <div class="flex items-center justify-between text-xs mb-1.5">
            <span :class="timeLeft > 8 ? 'text-[#9eb3aa]' : 'text-rose-300 font-semibold'">
              {{ timeLeft > 0 ? 'Tiempo restante' : '¡Se acabó el tiempo!' }}
            </span>
            <span
              class="font-mono font-bold text-base"
              :class="timeLeft > 8 ? 'text-brass-200' : 'text-rose-400 animate-pulse'"
            >
              {{ timeLeft }}s
            </span>
          </div>
          <div class="h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-1000 ease-linear"
              :class="timeLeft > 8 ? (type === 'verdad' ? 'bg-emerald-400' : 'bg-brass-400') : 'bg-rose-500'"
              :style="{ width: `${(timeLeft / TOTAL_TIME) * 100}%` }"
            ></div>
          </div>
        </div>

        <!-- Mobile-friendly big action buttons -->
        <div class="grid grid-cols-2 gap-3 mt-6">
          <button
            type="button"
            @click="handleResponse(false)"
            class="py-3.5 px-4 rounded-2xl bg-rose-600/22 hover:bg-rose-600/35 active:scale-[0.96] border border-rose-400/40 text-rose-100 font-bold text-sm transition flex items-center justify-center gap-1.5"
          >
            <span>✕</span>
            <span>No cumplió</span>
          </button>

          <button
            type="button"
            @click="handleResponse(true)"
            class="py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.96] border border-emerald-300/45 text-white font-bold text-sm shadow-xl transition flex items-center justify-center gap-1.5"
          >
            <span>✓</span>
            <span>¡Cumplido!</span>
          </button>
        </div>

        <button
          type="button"
          @click="nextQuestion"
          class="btn-felt w-full mt-2.5 py-2.5 rounded-xl font-semibold text-xs text-brass-200 inline-flex items-center justify-center gap-1.5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3.5 h-3.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          Cambiar pregunta
        </button>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import {
  playCompleted,
  playFailed,
  playNextQuestion,
  playTimerTick,
  playTimeUp,
  playModalClose,
} from '@/composables/useWheelSound';

const TOTAL_TIME = 30;

const props = defineProps<{
  isVisible: boolean;
  type: 'verdad' | 'reto';
  question: string;
  player?: string;
  playerColor?: string;
}>();

const emit = defineEmits<{
  (e: 'onClose'): void;
  (e: 'onResponse', accepted: boolean): void;
  (e: 'onNext'): void;
}>();

const store = useGameStore();
const timeLeft = ref(TOTAL_TIME);
const resultState = ref<'passed' | 'failed' | null>(null);
let timer: ReturnType<typeof setInterval> | null = null;
let resultTimeout: ReturnType<typeof setTimeout> | null = null;

const stopTimer = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const clearResultTimeout = () => {
  if (resultTimeout) {
    clearTimeout(resultTimeout);
    resultTimeout = null;
  }
};

const startTimer = () => {
  stopTimer();
  resultState.value = null;
  timeLeft.value = TOTAL_TIME;
  timer = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--;
      if (store.soundEnabled) {
        if (timeLeft.value === 0) {
          playTimeUp();
        } else if (timeLeft.value <= 10) {
          playTimerTick(timeLeft.value <= 3);
        }
      }
    } else {
      stopTimer();
    }
  }, 1000);
};

watch(
  () => [props.isVisible, props.question],
  ([visible]) => {
    if (visible) {
      startTimer();
    } else {
      stopTimer();
      clearResultTimeout();
      resultState.value = null;
    }
  }
);

onUnmounted(() => {
  stopTimer();
  clearResultTimeout();
});

const closeModal = () => {
  stopTimer();
  clearResultTimeout();
  resultState.value = null;
  if (store.soundEnabled) playModalClose();
  emit('onClose');
};

const nextQuestion = () => {
  if (store.soundEnabled) playNextQuestion();
  emit('onNext');
  startTimer();
};

const handleResponse = (accepted: boolean) => {
  stopTimer();
  resultState.value = accepted ? 'passed' : 'failed';
  if (store.soundEnabled) {
    if (accepted) {
      playCompleted();
    } else {
      playFailed();
    }
  }
  clearResultTimeout();
  resultTimeout = setTimeout(() => {
    resultState.value = null;
    emit('onResponse', accepted);
  }, accepted ? 920 : 1120);
};
</script>

<style scoped>
.result-passed {
  animation: celebratePop 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
  border-color: rgba(52, 211, 153, 0.55);
}

.result-failed {
  animation: shakeDrop 0.48s ease-in-out both;
  border-color: rgba(251, 113, 133, 0.55);
}

@keyframes celebratePop {
  0% { transform: scale(0.84); opacity: 0.2; }
  65% { transform: scale(1.04); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes shakeDrop {
  0%, 100% { transform: translateX(0); }
  18% { transform: translateX(-10px); }
  36% { transform: translateX(10px); }
  54% { transform: translateX(-7px); }
  72% { transform: translateX(5px); }
}
</style>
