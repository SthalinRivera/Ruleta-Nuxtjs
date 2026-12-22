<template>
  <div class="casino-panel w-full max-w-sm rounded-2xl p-6 text-center">
    <div class="w-12 h-12 mx-auto rounded-full bg-brass-400/15 border border-brass-400/35 flex items-center justify-center text-brass-200 mb-3">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
      </svg>
    </div>
    <h2 class="font-display text-2xl font-bold text-ivory mb-1">Clásico</h2>
    <p class="text-sm text-[#9eb3aa] mb-5">Verdades y retos casuales para empezar la noche</p>
    <button @click="goToGame" class="btn-brass px-8 py-2.5 rounded-full text-sm">
      Jugar ahora
    </button>
  </div>
</template>

<script setup lang="ts">
const router = useRouter();

const goToGame = () => {
  router.push('/game');
};
</script>