<template>
  <section class="casino-panel max-w-lg mx-auto my-8 p-6 rounded-2xl space-y-5">
    <h1 class="font-display text-3xl text-brass-200">Verdad o reto</h1>
    <form v-if="guest" class="space-y-4" @submit.prevent="request('submit')">
      <p>Envía tu propuesta al anfitrión de la ruleta.</p>
      <label>Tu nombre o apodo
        <input v-model.trim="name" required maxlength="32" autocomplete="nickname">
      </label>
      <label>Tipo
        <select v-model="type">
          <option value="verdad">Verdad</option>
          <option value="reto">Reto</option>
        </select>
      </label>
      <label>{{ type === 'reto' ? 'Escribe un reto' : 'Escribe una pregunta' }}
        <textarea v-model="question" required maxlength="300" rows="4" />
      </label>
      <button class="btn-brass" :disabled="busy || !name || !question.trim()">Enviar propuesta</button>
    </form>
    <template v-else-if="!room">
      <p>Crea una sala para recibir propuestas durante cuatro horas. Tú eliges cuáles se guardan en tu ruleta.</p>
      <button class="btn-brass" :disabled="busy" @click="request('create')">Crear sala</button>
    </template>
    <template v-else>
      <label>Comparte este enlace con los jugadores
        <input readonly :value="url" @focus="($event.target as HTMLInputElement).select()">
      </label>
      <div class="flex gap-2 flex-wrap">
        <button class="btn-brass" @click="copy">Copiar enlace</button>
        <button class="btn-felt" :disabled="busy" @click="request('list')">Actualizar propuestas</button>
      </div>
      <p v-if="!entries.length">Aún no hay propuestas. Pulsa actualizar para ver las nuevas.</p>
      <article v-for="(item, i) in entries" :key="i" class="border-t border-white/20 pt-4 break-words">
        <strong class="text-brass-200">{{ item.name }} · {{ item.type }}</strong>
        <p class="my-2 whitespace-pre-wrap">{{ item.question }}</p>
        <button class="btn-felt" :disabled="added(item)" @click="game.addQuestion(item.type, item.question)">
          {{ added(item) ? 'En la ruleta ✓' : 'Agregar a la ruleta' }}
        </button>
      </article>
      <div class="flex flex-wrap justify-between items-center">
        <NuxtLink to="/game" class="btn-brass rounded-full px-4 py-3">Ir a la ruleta</NuxtLink>
        <button :disabled="busy" @click="closeRoom">Cerrar sala</button>
      </div>
    </template>
    <p role="status" class="text-brass-200">{{ message }}</p>
  </section>
</template>

<script setup lang="ts">
import { useGameStore } from '@/stores/gameStore'

type Entry = { name: string; type: string; question: string }
type Room = { id: string; owner: string }
const game = useGameStore()
const route = useRoute()
const guest = computed(() => route.query.invite)
const room = ref<Room>()
const entries = ref<Entry[]>([])
const name = ref('')
const question = ref('')
const type = ref('verdad')
const busy = ref(false)
const message = ref('')
const key = 'ruleta.sala'
const url = computed(() => location.origin + '/sala?invite=' + room.value?.id)
const added = (item: Entry) => game.questions.some(q => q.type === item.type && q.question === item.question)

onMounted(() => {
  if (guest.value) return
  const saved = sessionStorage.getItem(key)
  if (saved) {
    room.value = JSON.parse(saved)
    request('list')
  }
})

function reset() {
  room.value = undefined
  entries.value = []
  sessionStorage.removeItem(key)
}

async function request(action: 'create' | 'submit' | 'list' | 'close') {
  if (busy.value) return
  busy.value = true
  message.value = ''
  try {
    const body = action === 'submit'
      ? { action, id: guest.value, name: name.value, type: type.value, question: question.value }
      : { action, ...room.value }
    const data = await $fetch('/api/sala', { method: 'POST', body, retry: 0 })
    if ('owner' in data) {
      room.value = data
      sessionStorage.setItem(key, JSON.stringify(data))
    } else if ('entries' in data) {
      entries.value = data.entries
      message.value = 'Propuestas actualizadas.'
    } else if (action === 'close') {
      reset()
      message.value = 'Sala cerrada.'
    } else {
      question.value = ''
      message.value = '¡Propuesta enviada! Puedes enviar otra.'
    }
  } catch (error: any) {
    if (error.statusCode === 404) {
      if (!guest.value) reset()
      message.value = 'La sala ya no está disponible.'
    } else {
      message.value = error.statusCode === 429 ? 'Se alcanzó el límite de capacidad.' : 'No se pudo completar. Vuelve a intentarlo.'
    }
  } finally {
    busy.value = false
  }
}

async function copy() {
  try {
    await navigator.clipboard.writeText(url.value)
    message.value = 'Enlace copiado.'
  } catch {
    message.value = 'Selecciona el enlace y cópialo manualmente.'
  }
}

function closeRoom() {
  if (confirm('¿Cerrar la sala? Se perderán las propuestas que no agregaste.')) request('close')
}
</script>

<style scoped>
label { display: block; }
input, select, textarea {
  width: 100%;
  display: block;
  background: #081b15;
  color: white;
  border: 1px solid #67877b;
  border-radius: 12px;
  padding: 12px;
  margin-top: 6px;
}
button { border-radius: 24px; padding: 12px 16px; }
button:disabled { opacity: .6; }
</style>
