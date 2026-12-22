<template>
  <transition name="fade-scale">
    <div
      v-if="isVisible"
      class="fixed inset-0 bg-felt-950/95 backdrop-blur-lg flex items-center justify-center z-[60] p-4"
      @click.self="closeModal"
    >
      <div class="casino-panel relative w-full max-w-md rounded-3xl p-6 sm:p-7 overflow-hidden">
        <div
          class="absolute top-0 left-0 right-0 h-1.5"
          :class="type === 'verdad' ? 'bg-emerald-500' : 'bg-rose-600'"
        ></div>

        <button
          type="button"
          @click="closeModal"
          class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-[#b7c7c0] hover:text-ivory flex items-center justify-center transition"
          aria-label="Cerrar"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div class="flex items-center gap-2 mb-4">
          <span
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border"
            :class="type === 'verdad'
              ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
              : 'bg-rose-500/15 text-rose-200 border-rose-400/35'"
          >
            {{ type === 'verdad' ? '😇 Verdad' : '🔥 Reto' }}
          </span>
          <span v-if="player" class="text-xs text-[#9eb3aa] font-medium truncate">
            para <strong class="text-ivory">{{ player }}</strong>
          </span>
        </div>

        <p class="font-display text-xl sm:text-2xl leading-snug text-ivory min-h-[92px] flex items-center">
          {{ question }}
        </p>

        <!-- Timer progress bar -->
        <div class="mt-6">
          <div class="flex items-center justify-between text-xs mb-1.5">
            <span :class="timeLeft > 5 ? 'text-[#9eb3aa]' : 'text-rose-300 font-semibold'">
              {{ timeLeft > 0 ? 'Tiempo restante' : '¡Se acabó el tiempo!' }}
            </span>
            <span class="font-mono font-bold text-sm" :class="timeLeft > 5 ? 'text-brass-200' : 'text-rose-400'">
              {{ timeLeft }}s
            </span>
          </div>
          <div class="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-1000 ease-linear"
              :class="timeLeft > 8 ? 'bg-brass-400' : 'bg-rose-500'"
              :style="{ width: `${(timeLeft / TOTAL_TIME) * 100}%` }"
            ></div>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2.5 mt-6">
          <button
            type="button"
            @click="handleResponse(false)"
            class="py-3 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-400/35 text-rose-200 font-semibold text-sm transition"
          >
            No cumplió
          </button>

          <button
            type="button"
            @click="nextQuestion"
            class="btn-felt py-3 px-3 rounded-xl font-semibold text-sm"
          >
            Otra
          </button>

          <button
            type="button"
            @click="handleResponse(true)"
            class="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-300/40 text-white font-bold text-sm shadow-lg transition"
          >
            ¡Cumplido!
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue';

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

const timeLeft = ref(TOTAL_TIME);
let timer: ReturnType<typeof setInterval> | null = null;

const stopTimer = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const startTimer = () => {
  stopTimer();
  timeLeft.value = TOTAL_TIME;
  timer = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--;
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
    }
  }
);

onUnmounted(() => {
  stopTimer();
});

const closeModal = () => {
  stopTimer();
  emit('onClose');
};

const nextQuestion = () => {
  emit('onNext');
  startTimer();
};

const handleResponse = (accepted: boolean) => {
  stopTimer();
  emit('onResponse', accepted);
  closeModal();
};
</script>
