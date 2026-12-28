<template>
  <Teleport to="body">
    <transition name="fade-scale">
      <div
        v-if="isMainModalVisible && !isQuestionsModalVisible"
        class="fixed inset-0 bg-felt-950/82 backdrop-blur-md flex items-end sm:items-center justify-center z-50 p-3 sm:p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
        @click.self="closeMainModal"
      >
        <div class="casino-panel relative w-full max-w-sm rounded-[2rem] p-6 sm:p-7 text-center overflow-hidden modal-sheet">
          <!-- Subtle top accent bar matching the winning slice color -->
          <div
            class="absolute top-0 left-0 right-0 h-1.5"
            :style="{ backgroundColor: playerColor || '#d4a942' }"
          ></div>

          <button
            type="button"
            @click="closeMainModal"
            class="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 text-[#b7c7c0] hover:text-ivory flex items-center justify-center transition active:scale-90"
            aria-label="Cerrar"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <!-- Drag pill visual on mobile -->
          <div class="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4 sm:hidden"></div>

          <p class="text-[11px] uppercase tracking-[0.24em] text-brass-300 font-bold">
            ¡Te toca!
          </p>

          <!-- Player medallion using their exact wheel slice color -->
          <div class="mt-4 mb-3 flex justify-center">
            <div
              class="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-display font-bold text-ivory shadow-2xl ring-4 ring-brass-300/50 animate-pop-in"
              :style="{ backgroundColor: playerColor || '#b81d2e' }"
            >
              {{ playerInitial }}
            </div>
          </div>

          <h2 class="font-display text-3xl sm:text-4xl font-bold text-ivory tracking-tight break-words">
            {{ player }}
          </h2>

          <p class="text-sm text-[#9eb3aa] mt-1.5 mb-6">
            Elige tu destino
          </p>

          <div class="grid grid-cols-2 gap-3">
            <button
              type="button"
              @click="openQuestionsModal('verdad')"
              class="group relative py-4 px-4 rounded-2xl bg-[#0f766e] hover:bg-[#118a80] active:scale-[0.96] border border-emerald-200/35 text-ivory font-bold text-base shadow-xl transition"
            >
              <span class="block text-2xl mb-1 group-hover:scale-110 transition-transform">😇</span>
              <span>Verdad</span>
            </button>

            <button
              type="button"
              @click="openQuestionsModal('reto')"
              class="group relative py-4 px-4 rounded-2xl bg-[#b81d2e] hover:bg-[#ce2336] active:scale-[0.96] border border-rose-200/35 text-ivory font-bold text-base shadow-xl transition"
            >
              <span class="block text-2xl mb-1 group-hover:scale-110 transition-transform">🔥</span>
              <span>Reto</span>
            </button>
          </div>

          <div class="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              @click="removeCurrentPlayer"
              class="text-[#9eb3aa] hover:text-rose-300 font-medium transition px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10"
            >
              Sacar jugador
            </button>
            <button
              type="button"
              @click="spinAgainClick"
              class="text-brass-200 hover:text-brass-100 font-semibold transition px-2.5 py-1.5 rounded-lg hover:bg-brass-400/10 inline-flex items-center gap-1.5"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3.5 h-3.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              Girar otra vez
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
      @on-response="handleQuestionResult"
      @on-next="refreshQuestion"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import QuestionsModal from '@/components/QuestionsModal.vue';
import {
  playChooseTruth,
  playChooseDare,
  playModalOpen,
  playModalClose,
  playUiTap,
  playRemovePlayer,
} from '@/composables/useWheelSound';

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

const playerInitial = computed(() =>
  props.player ? props.player.trim().charAt(0).toUpperCase() : '?'
);

onMounted(() => {
  if (store.soundEnabled) {
    playModalOpen();
  }
});

const openQuestionsModal = (type: 'verdad' | 'reto') => {
  selectedType.value = type;
  currentQuestion.value = store.getRandomQuestion(type);
  if (store.soundEnabled) {
    if (type === 'verdad') {
      playChooseTruth();
    } else {
      playChooseDare();
    }
  }
  isQuestionsModalVisible.value = true;
};

const refreshQuestion = () => {
  currentQuestion.value = store.getRandomQuestion(selectedType.value);
};

const closeMainModal = () => {
  if (store.soundEnabled) playModalClose();
  isMainModalVisible.value = false;
  emit('close');
};

const removeCurrentPlayer = () => {
  if (store.soundEnabled) playRemovePlayer();
  emit('remove-player', props.playerId || props.player);
};

const spinAgainClick = () => {
  if (store.soundEnabled) playUiTap();
  emit('spin-again');
};

const closeQuestionsModal = () => {
  isQuestionsModalVisible.value = false;
};

const handleQuestionResult = () => {
  isQuestionsModalVisible.value = false;
  isMainModalVisible.value = false;
  emit('close');
};
</script>

<style scoped>
.animate-pop-in {
  animation: popIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes popIn {
  0% {
    transform: scale(0.7);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
