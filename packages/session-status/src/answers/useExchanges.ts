// The exchanges of the open page, for the parts that show them or make room for them.
import { computed, ref } from 'vue'
import { getStore } from './store.ts'
import { peekSendSession } from './sendSession.ts'
import { exchanges } from './exchange.ts'
import type { ExchangeEntry } from './exchange.ts'

// The places the reader went to from the tray's line of answered places, by request.
export const visitedPlaces = ref<Record<string, string[]>>({})

export function useExchanges () {
  const session = peekSendSession(getStore().name)
  const all = computed<ExchangeEntry[]>(() => session ? exchanges(session.asked.value, session.statuses.value, session.revision.value) : [])
  const has = (key: string): boolean => all.value.some(entry => entry.key === key)
  return { all, has }
}
