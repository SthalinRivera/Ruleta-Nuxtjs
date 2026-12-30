import { randomUUID } from 'node:crypto'

type Entry = { name: string; type: 'verdad' | 'reto'; question: string }
type Room = { owner: string; expires: number; entries: Entry[] }
const rooms = new Map<string, Room>()

export default defineEventHandler(async event => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const invalid = () => createError({ statusCode: 400, statusMessage: 'Invalid input' })
  if (!getHeader(event, 'content-type')?.startsWith('application/json')) throw invalid()
  const body = await readBody(event)
  const now = Date.now()
  for (const [key, room] of rooms) if (room.expires <= now) rooms.delete(key)
  const full = () => createError({ statusCode: 429, statusMessage: 'Capacity reached' })
  if (body?.action === 'create') {
    if (rooms.size >= 200) throw full()
    const id = randomUUID()
    const owner = randomUUID()
    rooms.set(id, { owner, expires: now + 4 * 3600000, entries: [] })
    return { id, owner }
  }
  const room = rooms.get(body?.id)
  if (!room) throw createError({ statusCode: 404, statusMessage: 'Room expired' })
  if (body.action === 'submit') {
    const clean = (value: unknown, max: number) => {
      if (typeof value !== 'string' || !value.trim() || value.length > max) throw invalid()
      return value.trim()
    }
    const name = clean(body.name, 32)
    const question = clean(body.question, 300)
    const type = body.type
    if (type !== 'verdad' && type !== 'reto') throw invalid()
    if (room.entries.length >= 100) throw full()
    if (!room.entries.some(e => e.question === question && e.type === type)) {
      room.entries.push({ name, question, type })
    }
    return { ok: true }
  }
  if (body.owner !== room.owner) throw createError({ statusCode: 403 })
  if (body.action === 'list') return { entries: room.entries }
  if (body.action === 'close') {
    rooms.delete(body.id)
    return { ok: true }
  }
  throw invalid()
})
