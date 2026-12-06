// Tells the server where a player is in the app, so a parent can watch
// live: on every change, and every 15 seconds while the page is open.
// Parents are not reported.
import { api } from './api'

type Where = { player: number; view: string; detail: string; round_id: number }

let current: Where | null = null
let timer: number | undefined

function send() {
  if (!current || document.hidden) return
  const { player, ...rest } = current
  api.presence(player, rest).catch(() => {})
}

export function setPresence(player: number, view: string, detail = '', round_id = 0) {
  const next = { player, view, detail, round_id }
  if (current && JSON.stringify(current) === JSON.stringify(next)) return
  current = next
  send()
  window.clearInterval(timer)
  timer = window.setInterval(send, 15000)
}

export function clearPresence() {
  current = null
  window.clearInterval(timer)
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) send()
})
