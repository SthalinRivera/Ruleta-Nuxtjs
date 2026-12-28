<template>
  <nav
    class="fixed z-40 bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-md casino-panel rounded-2xl px-2 py-1.5"
    aria-label="Navegación principal"
  >
    <div class="grid grid-cols-5 items-center gap-1">
      <NuxtLink to="/game" class="dock-link" active-class="is-active">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-5 h-5">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke-linecap="round" />
        </svg>
        <span>Ruleta</span>
      </NuxtLink>

      <NuxtLink to="/player" class="dock-link" active-class="is-active">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
        </svg>
        <span>Jugadores</span>
      </NuxtLink>

      <NuxtLink to="/questions" class="flex flex-col items-center justify-center gap-0.5">
        <span
          class="btn-brass w-10 h-10 rounded-full flex items-center justify-center -mt-4 shadow-lg"
          :class="{ 'ring-2 ring-brass-100/80': $route.path === '/questions' }"
          title="Preguntas y Retos"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.4" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </span>
        <span class="text-[10px] font-semibold text-brass-200/90 leading-none">Retos</span>
      </NuxtLink>

      <NuxtLink to="/generateQuestions" class="dock-link" active-class="is-active">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
        </svg>
        <span>IA</span>
      </NuxtLink>

      <NuxtLink to="/about" class="dock-link" active-class="is-active">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
        </svg>
        <span>Info</span>
      </NuxtLink>
    </div>
  </nav>
</template>

<script setup lang="ts">
</script>

<style scoped>
.dock-link {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 6px 4px;
  border-radius: 12px;
  color: #93aba1;
  font-size: 10px;
  font-weight: 600;
  transition: color 0.18s ease, background-color 0.18s ease;
}

.dock-link:hover {
  color: #f7f3ea;
  background: rgba(255, 255, 255, 0.05);
}

.dock-link.is-active {
  color: #f5dfa0;
  background: rgba(212, 169, 66, 0.14);
}
</style>