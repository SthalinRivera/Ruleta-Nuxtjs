<template>
  <section class="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-10 space-y-6">
    <header class="text-center">
      <h1 class="font-display text-3xl sm:text-4xl font-bold text-ivory tracking-tight">
        Sobre Ruleta Real
      </h1>
      <p class="mt-3 text-sm sm:text-base text-[#aec2b9] max-w-xl mx-auto leading-relaxed">
        Una versión renovada de Verdad o Reto construida para sentirse como una ruleta física de verdad: madera, latón cepillado, clavijas y física real.
      </p>
    </header>

    <div class="grid sm:grid-cols-3 gap-4">
      <div class="casino-panel rounded-2xl p-5">
        <div class="w-10 h-10 rounded-xl bg-brass-400/15 border border-brass-400/30 flex items-center justify-center text-brass-200 mb-3">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-5 h-5">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="2" fill="currentColor" />
            <path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke-linecap="round" />
          </svg>
        </div>
        <h2 class="font-display text-lg font-semibold text-ivory mb-1.5">Física Real</h2>
        <p class="text-xs sm:text-sm text-[#9eb3aa] leading-relaxed">
          Desaceleración progresiva, rebote mecánico en el puntero superior y resultado exacto según dónde se detiene la rueda.
        </p>
      </div>

      <div class="casino-panel rounded-2xl p-5">
        <div class="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-200 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </div>
        <h2 class="font-display text-lg font-semibold text-ivory mb-1.5">Vista en Vivo</h2>
        <p class="text-xs sm:text-sm text-[#9eb3aa] leading-relaxed">
          Mientras escribes cada jugador, su gajo aparece automáticamente en la ruleta con un color único asignado solo.
        </p>
      </div>

      <div class="casino-panel rounded-2xl p-5">
        <div class="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-200 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
          </svg>
        </div>
        <h2 class="font-display text-lg font-semibold text-ivory mb-1.5">Sonido Auténtico</h2>
        <p class="text-xs sm:text-sm text-[#9eb3aa] leading-relaxed">
          Cada clavija que golpea el puntero reproduce un clic suave sincronizado, y puedes silenciarlo cuando quieras.
        </p>
      </div>
    </div>

    <div class="text-center pt-4">
      <NuxtLink to="/game" class="btn-brass px-8 py-3 rounded-full text-sm inline-flex items-center gap-2">
        Ir a jugar
      </NuxtLink>
      <p class="text-xs text-[#7f978d] mt-6">© 2026 Ruleta Real · Verdad o Reto</p>
    </div>
  </section>
</template>

<script setup lang="ts">
</script>
