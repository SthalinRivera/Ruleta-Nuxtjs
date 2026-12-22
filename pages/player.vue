<template>
  <section class="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-10">
    <div class="text-center lg:text-left mb-5">
      <h1 class="font-display text-2xl sm:text-3xl font-bold text-ivory tracking-tight">
        Armar Jugadores
      </h1>
      <p class="text-xs sm:text-sm text-[#9eb3aa] mt-0.5">
        Mientras escribes cada nombre, mira cómo aparece su gajo y cambia de color automáticamente en la ruleta.
      </p>
    </div>

    <div class="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      <!-- Live wheel preview -->
      <div class="lg:col-span-6 flex flex-col items-center order-1 lg:order-2">
        <SpinnerWheel size="md" :open-modal-on-win="false" />
        <p class="mt-3 text-xs text-[#9eb3aa] text-center">
          Vista previa en vivo · también puedes girarla para probarla
        </p>
      </div>

      <!-- Player form -->
      <div class="lg:col-span-6 order-2 lg:order-1 space-y-4">
        <AddPlayerForm />

        <div class="flex justify-center lg:justify-start">
          <button
            type="button"
            @click="goToGame"
            class="btn-brass w-full sm:w-auto px-10 py-3.5 rounded-full text-sm sm:text-base inline-flex items-center justify-center gap-2"
          >
            Jugar ahora
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.2" stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const router = useRouter();

const goToGame = () => {
  router.push('/game');
};
</script>
