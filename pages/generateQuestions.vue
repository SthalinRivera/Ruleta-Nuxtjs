<template>
  <section class="max-w-2xl mx-auto px-4 sm:px-6 pt-5 pb-10">
    <div class="casino-panel rounded-2xl p-5 sm:p-6">
      <h1 class="font-display text-2xl sm:text-3xl font-bold text-ivory mb-1">
        Generar retos con IA
      </h1>
      <p class="text-sm text-[#9eb3aa] mb-5">
        Describe el ambiente del grupo y genera preguntas personalizadas de verdad o reto.
      </p>

      <div class="space-y-3">
        <input
          v-model="userInput"
          type="text"
          placeholder="Ejemplo: fiesta con amigos, romántico, picante, viaje…"
          class="casino-input w-full px-4 py-3 rounded-xl text-sm"
          @keydown.enter.prevent="generateAndPreviewQuestions"
        />

        <div class="flex flex-wrap gap-2">
          <button
            v-for="preset in presets"
            :key="preset"
            type="button"
            @click="userInput = preset"
            class="btn-felt text-xs px-3 py-1.5 rounded-full"
          >
            {{ preset }}
          </button>
        </div>

        <div class="flex gap-2 pt-1">
          <button
            type="button"
            @click="generateAndPreviewQuestions"
            :disabled="isLoading || !userInput.trim()"
            class="btn-brass flex-1 py-3 px-5 rounded-xl text-sm inline-flex items-center justify-center gap-2"
          >
            <span>{{ isLoading ? 'Generando…' : 'Generar preguntas' }}</span>
          </button>

          <button
            type="button"
            @click="saveQuestions"
            :disabled="generatedQuestions.length === 0"
            class="btn-felt px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-40"
          >
            Guardar todas
          </button>
        </div>

        <p v-if="response" class="text-xs font-medium text-brass-200 pt-1">
          {{ response }}
        </p>
      </div>

      <div v-if="generatedQuestions.length" class="mt-6 pt-5 border-t border-white/10">
        <h2 class="text-xs font-bold uppercase tracking-[0.18em] text-brass-300 mb-3">
          Preguntas generadas
        </h2>
        <ul class="space-y-2">
          <li
            v-for="(item, index) in generatedQuestions"
            :key="index"
            class="py-2.5 px-3.5 rounded-xl bg-felt-950/60 border border-white/[0.06]"
          >
            <span
              class="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1"
              :class="item.type === 'verdad'
                ? 'bg-emerald-500/18 text-emerald-200'
                : 'bg-rose-500/18 text-rose-200'"
            >
              {{ item.type }}
            </span>
            <p class="text-sm text-ivory">{{ item.question }}</p>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useGameStore } from '~/stores/gameStore';

const userInput = ref('');
const response = ref<string | null>(null);
const isLoading = ref(false);
const gameStore = useGameStore();
const presets = ['Amigos de confianza', 'Para parejas', 'Fiesta divertida', 'Sin filtros'];

const generateAndPreviewQuestions = async () => {
  if (!userInput.value.trim()) return;
  isLoading.value = true;
  response.value = null;
  try {
    await gameStore.fetchAndPreviewQuestions(userInput.value);
    response.value = gameStore.generatedQuestions.length > 0
      ? 'Listo: revisa las preguntas y presiona Guardar todas.'
      : 'No se recibieron preguntas. Verifica tu clave de OpenAI.';
  } catch (error) {
    console.error('Error generando preguntas:', error);
    response.value = 'No se pudo conectar con la IA. Asegúrate de configurar NUXT_PUBLIC_OPENAI_API_KEY.';
  } finally {
    isLoading.value = false;
  }
};

const saveQuestions = () => {
  if (gameStore.generatedQuestions.length > 0) {
    gameStore.generatedQuestions.forEach(question => {
      gameStore.addQuestion(question.type, question.question);
    });
    response.value = '¡Preguntas guardadas en tu ruleta!';
  }
};

const generatedQuestions = computed(() => gameStore.generatedQuestions);
</script>
