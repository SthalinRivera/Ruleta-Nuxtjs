<template>
  <div class="felt-table-bg min-h-screen text-ivory flex flex-col">
    <div class="felt-content flex-1 flex flex-col pb-28">
      <AplicactionBarMovil />
      <main class="flex-1">
        <slot />
      </main>
    </div>
    <ApplicationBar />
  </div>
</template>

<script setup lang="ts">
</script>
