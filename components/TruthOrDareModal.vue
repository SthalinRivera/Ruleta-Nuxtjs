<template>
  <Teleport to="body">
    <transition name="fade-scale">
      <div
        v-if="isMainModalVisible"
        class="fixed inset-0 bg-felt-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
        @click.self="closeMainModal"
      >
        <div class="casino-panel relative w-full max-w-md rounded-3xl p-6 sm:p-7 text-center overflow-hidden">
          <!-- Subtle top accent bar matching the winning slice color -->
          <div
            class="absolute top-0 left-0 right-0 h-1.5"
            :style="{ backgroundColor: playerColor || '#d4a942' }"
          ></div>

          <button
            type="button"
            @click="closeMainModal"
            class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-[#b7c7c0] hover:text-ivory flex items-center justify-center transition"
            aria-label="Cerrar"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <p class="text-xs uppercase tracking-[0.22em] text-brass-300 font-semibold mt-2">
            Turno seleccionado
          </p>

          <!-- Player medallion using their exact wheel slice color -->
          <div class="mt-4 mb-3 flex justify-center">
            <div
              class="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-display font-bold text-ivory shadow-xl ring-4 ring-brass-300/45"
              :style="{ backgroundColor: playerColor || '#b81d2e' }"
            >
              {{ playerInitial }}
            </div>
          </div>

          <h2 class="font-display text-3xl sm:text-4xl font-bold text-ivory tracking-tight break-words">
            {{ player }}
          </h2>

          <p class="text-sm text-[#9eb3aa] mt-2 mb-6">
            ¿Qué te toca responder hoy?
          </p>

          <div class="grid grid-cols-2 gap-3">
            <button
              type="button"
              @click="openQuestionsModal('verdad')"
              class="group relative py-3.5 px-4 rounded-2xl bg-[#0f766e] hover:bg-[#118a80] border border-emerald-200/30 text-ivory font-bold text-base shadow-lg transition transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span class="block text-xl mb-0.5">😇</span>
              <span>Verdad</span>
            </button>

            <button
              type="button"
              @click="openQuestionsModal('reto')"
              class="group relative py-3.5 px-4 rounded-2xl bg-[#b81d2e] hover:bg-[#ce2336] border border-rose-200/30 text-ivory font-bold text-base shadow-lg transition transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span class="block text-xl mb-0.5">🔥</span>
              <span>Reto</span>
            </button>
          </div>

          <div class="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              @click="$emit('remove-player', playerId || player)"
              class="text-[#9eb3aa] hover:text-rose-300 font-medium transition px-2 py-1"
            >
              Sacar de la ruleta
            </button>
            <button
              type="button"
              @click="$emit('spin-again')"
              class="text-brass-200 hover:text-brass-100 font-semibold transition px-2 py-1 inline-flex items-center gap-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3.5 h-3.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              Girar de nuevo
            </button>
          </div>
        </div>
      </div>
    </transition>

    <QuestionsModal
      :is-visible="isQuestionsModalVisible"
      :type="selectedType"
      :question="currentQuestion"
      :player="player"
      :player-color="playerColor"
      @on-close="closeQuestionsModal"
      @on-next="refreshQuestion"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import QuestionsModal from '@/components/QuestionsModal.vue';

const props = defineProps<{
  player: string;
  playerColor?: string;
  playerId?: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'remove-player', playerId: string): void;
  (e: 'spin-again'): void;
}>();

const store = useGameStore();
const isMainModalVisible = ref(true);
const isQuestionsModalVisible = ref(false);
const selectedType = ref<'verdad' | 'reto'>('verdad');
const currentQuestion = ref<string>('');

const playerInitial = computed(() => (props.player ? props.player.trim().charAt(0).toUpperCase() : '?'));

const openQuestionsModal = (type: 'verdad' | 'reto') => {
  selectedType.value = type;
  currentQuestion.value = store.getRandomQuestion(type);
  isQuestionsModalVisible.value = true;
};

const refreshQuestion = () => {
  currentQuestion.value = store.getRandomQuestion(selectedType.value);
};

const closeMainModal = () => {
  isMainModalVisible.value = false;
  emit('close');
};

const closeQuestionsModal = () => {
  isQuestionsModalVisible.value = false;
};
</script>
