<template>
  <div class="casino-panel rounded-2xl p-5">
    <div class="flex items-center justify-between gap-2 mb-4">
      <div>
        <h2 class="font-display text-xl sm:text-2xl font-semibold text-ivory">
          Preguntas y Retos
        </h2>
        <p class="text-xs text-[#9eb3aa] mt-0.5">
          {{ truthsCount }} verdades · {{ daresCount }} retos
        </p>
      </div>
      <button
        type="button"
        @click="store.restoreDefaultQuestions()"
        class="btn-felt text-xs font-semibold px-3 py-1.5 rounded-lg"
      >
        Restaurar base
      </button>
    </div>

    <!-- Segmented type selector -->
    <div class="grid grid-cols-2 gap-2 mb-3">
      <button
        type="button"
        @click="questionType = 'verdad'"
        class="py-2.5 rounded-xl text-sm font-semibold border transition"
        :class="questionType === 'verdad'
          ? 'bg-[#0f766e] border-emerald-300/40 text-white shadow'
          : 'bg-felt-950/60 border-white/10 text-[#9eb3aa] hover:text-ivory'"
      >
        😇 Verdad
      </button>
      <button
        type="button"
        @click="questionType = 'reto'"
        class="py-2.5 rounded-xl text-sm font-semibold border transition"
        :class="questionType === 'reto'
          ? 'bg-[#b81d2e] border-rose-300/40 text-white shadow'
          : 'bg-felt-950/60 border-white/10 text-[#9eb3aa] hover:text-ivory'"
      >
        🔥 Reto
      </button>
    </div>

    <div class="flex gap-2 mb-4">
      <input
        v-model="newQuestion"
        type="text"
        placeholder="Escribe una pregunta o reto nuevo…"
        class="casino-input flex-1 px-3.5 py-2.5 rounded-xl text-sm"
        @keydown.enter.prevent="addQuestion"
      />
      <button
        type="button"
        @click="addQuestion"
        :disabled="!newQuestion.trim()"
        class="btn-brass px-5 py-2.5 rounded-xl text-sm shrink-0"
      >
        Agregar
      </button>
    </div>

    <div class="max-h-[360px] overflow-y-auto pr-1">
      <TransitionGroup name="list-item" tag="ul" class="space-y-2">
        <li
          v-for="item in questions"
          :key="item.question"
          class="flex items-start justify-between gap-3 py-2.5 px-3 rounded-xl bg-felt-950/55 border border-white/[0.06]"
        >
          <div class="min-w-0">
            <span
              class="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1"
              :class="item.type === 'verdad'
                ? 'bg-emerald-500/18 text-emerald-200 border border-emerald-400/25'
                : 'bg-rose-500/18 text-rose-200 border border-rose-400/25'"
            >
              {{ item.type }}
            </span>
            <p class="text-sm text-ivory/95 leading-snug">{{ item.question }}</p>
          </div>
          <button
            type="button"
            @click="store.removeQuestion(item.question)"
            class="p-1.5 rounded-lg text-[#7f978d] hover:text-rose-300 hover:bg-rose-500/15 transition shrink-0"
            aria-label="Eliminar pregunta"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </li>
      </TransitionGroup>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';

const store = useGameStore();
const newQuestion = ref('');
const questionType = ref<'verdad' | 'reto'>('verdad');

const questions = computed(() => store.questions);
const truthsCount = computed(() => store.questions.filter(q => q.type === 'verdad').length);
const daresCount = computed(() => store.questions.filter(q => q.type === 'reto').length);

const addQuestion = () => {
  if (newQuestion.value.trim()) {
    store.addQuestion(questionType.value, newQuestion.value.trim());
    newQuestion.value = '';
  }
};
</script>
