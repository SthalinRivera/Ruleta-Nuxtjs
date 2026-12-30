<template>
  <section class="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-10 lg:pt-12">
    <div class="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
      <!-- Left: Editorial Hero Copy -->
      <div class="text-center lg:text-left order-2 lg:order-1">
        <h1 class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ivory tracking-tight leading-[1.08]">
          Gira la ruleta como en vivo
        </h1>

        <p class="mt-4 text-base sm:text-lg text-[#aec2b9] max-w-xl mx-auto lg:mx-0 leading-relaxed">
          Agrega jugadores y mira cómo se arma cada casilla al instante con colores automáticos, física realista de clavijas y retos listos para jugar.
        </p>

        <div class="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
          <NuxtLink
            to="/game"
            class="btn-brass w-full sm:w-auto px-8 py-3.5 rounded-full text-sm sm:text-base inline-flex items-center justify-center gap-2"
          >
            <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
            Ir a la ruleta
          </NuxtLink>

          <NuxtLink
            to="/player"
            class="btn-felt w-full sm:w-auto px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2"
          >
            Editar jugadores
          </NuxtLink>
        </div>

        <NuxtLink to="/sala" class="btn-felt inline-block mt-4 rounded-full px-6 py-3 text-sm font-semibold">
          Invitar a enviar verdades y retos
        </NuxtLink>

        <div class="mt-8 grid grid-cols-3 gap-3 max-w-md mx-auto lg:mx-0">
          <div class="casino-panel rounded-xl p-3 text-center">
            <p class="font-display text-xl font-bold text-brass-200">{{ store.players.length }}</p>
            <p class="text-[11px] text-[#9eb3aa] mt-0.5">Jugadores</p>
          </div>
          <div class="casino-panel rounded-xl p-3 text-center">
            <p class="font-display text-xl font-bold text-brass-200">{{ store.questions.length }}</p>
            <p class="text-[11px] text-[#9eb3aa] mt-0.5">Retos listos</p>
          </div>
          <div class="casino-panel rounded-xl p-3 text-center">
            <p class="font-display text-xl font-bold text-brass-200">Real</p>
            <p class="text-[11px] text-[#9eb3aa] mt-0.5">Física y audio</p>
          </div>
        </div>
      </div>

      <!-- Right: Live Showcase Roulette Wheel -->
      <div class="flex flex-col items-center order-1 lg:order-2">
        <SpinnerWheel
          :interactive="false"
          :show-pointer="true"
          :auto-idle-rotate="true"
          size="md"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useGameStore } from '@/stores/gameStore';

const store = useGameStore();
</script>