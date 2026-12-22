<template>
  <section class="max-w-2xl mx-auto px-4 sm:px-6 pt-5 pb-10 space-y-5">
    <AddQuestionForm />

    <div class="flex justify-center">
      <button
        type="button"
        @click="goToGame"
        class="btn-brass px-10 py-3.5 rounded-full text-sm sm:text-base inline-flex items-center gap-2"
      >
        Volver a la ruleta
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
const router = useRouter();

const goToGame = () => {
  router.push('/game');
};
</script>
