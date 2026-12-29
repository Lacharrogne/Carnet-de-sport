import { beforeEach, describe, expect, it } from 'vitest'

import { applyWaiting, createOfflineList, isRefused } from './offlineList'

type Row = { id: string; date: string; note?: string }
const row = (id: string, date: string, note?: string): Row => ({ id, date, ...(note ? { note } : {}) })

let account: Record<string, Row[]>
let online: boolean
/** Le téléphone se croit connecté, mais rien ne passe. */
let muted: boolean
let isFull: boolean
let stored: Map<string, string>

const openApp = () => {
  const reach = () => {
    if (!online || muted) throw new TypeError('Failed to fetch')
  }
  return createOfflineList<Row>({
    name: 'test',
    load: async (userId) => {
      reach()
      return [...(account[userId] ?? [])]
    },
    send: async (changed, removedIds, userId) => {
      reach()
      if (changed.some((item) => item.note === 'refusée')) throw { code: '22P02', message: 'invalide' }
      const ids = new Set([...changed.map((item) => item.id), ...removedIds])
      account[userId] = [...changed, ...(account[userId] ?? []).filter((item) => !ids.has(item.id))]
    },
    compare: (a, b) => b.date.localeCompare(a.date),
    isOnline: () => online,
    patienceMs: 30,
    storage: {
      getItem: (key) => stored.get(key) ?? null,
      setItem: (key, value) => {
        if (isFull) throw new Error('QuotaExceededError')
        stored.set(key, value)
      },
      removeItem: (key) => void stored.delete(key),
    },
  })
}

const ids = (rows: Row[]) => rows.map((item) => item.id)

beforeEach(() => {
  account = { a: [row('1', '2026-01-01')] }
  online = true
  muted = false
  isFull = false
  stored = new Map()
})

describe('isRefused', () => {
  it('distingue une valeur refusée d’un réseau ou d’un serveur absent', () => {
    expect(isRefused({ code: '22P02' })).toBe(true)
    expect(isRefused({ code: 'PGRST204' })).toBe(true)
    expect(isRefused({ code: '', message: 'TypeError: Failed to fetch' })).toBe(false)
    expect(isRefused({ code: 'PGRST301' })).toBe(false)
    expect(isRefused({ code: '57014' })).toBe(false)
  })
})

describe('applyWaiting', () => {
  it('ajoute, remplace et retire', () => {
    const items = [row('1', 'a'), row('2', 'b')]
    expect(applyWaiting(items, { '1': row('1', 'z'), '2': null, '3': row('3', 'c') })).toEqual([
      row('3', 'c'),
      row('1', 'z'),
    ])
  })
})

describe('createOfflineList', () => {
  const start = async () => {
    const list = openApp()
    list.open('a')
    await list.refresh()
    return list
  }
  const add = (list: ReturnType<typeof openApp>, item: Row) => list.save(list.get(), [item, ...list.get()])

  it('envoie tout de suite avec du réseau', async () => {
    const list = await start()
    expect(await add(list, row('2', '2026-01-02'))).toBe('sent')
    expect(ids(account.a)).toEqual(['2', '1'])
    expect(list.status().waiting).toBe(0)
  })

  it('s’ouvre et enregistre sans réseau, puis envoie après réouverture', async () => {
    await start()
    online = false
    const offline = openApp()
    expect(offline.open('a')).toBe(true)
    expect(ids(offline.get())).toEqual(['1'])
    expect(await add(offline, row('2', '2026-01-02'))).toBe('waiting')
    await expect(offline.refresh()).rejects.toThrow()

    // Un autre appareil ajoute une séance entre-temps.
    account.a.push(row('3', '2026-01-03'))
    online = true
    const again = openApp()
    again.open('a')
    expect(ids(again.get())).toEqual(['2', '1'])
    await again.refresh()
    expect(ids(again.get())).toEqual(['3', '2', '1'])
    expect(ids(account.a).sort()).toEqual(['1', '2', '3'])
    expect(again.status().waiting).toBe(0)
  })

  it('n’attend pas indéfiniment un réseau muet', async () => {
    const list = await start()
    muted = true
    expect(await add(list, row('2', '2026-01-02'))).toBe('waiting')
    expect(ids(list.get())).toEqual(['2', '1'])
  })

  it('garde une suppression faite sans réseau', async () => {
    const list = await start()
    online = false
    await list.save(list.get(), [])
    online = true
    await list.refresh()
    expect(account.a).toEqual([])
  })

  it('signale une valeur refusée et ne la garde pas', async () => {
    const list = await start()
    await expect(add(list, row('2', '2026-01-02', 'refusée'))).rejects.toMatchObject({ code: '22P02' })
    expect(ids(list.get())).toEqual(['1'])
    expect(list.status()).toEqual({ waiting: 0, refused: 0 })
  })

  it('une ligne refusée plus tard reste visible et ne retient pas les autres', async () => {
    const list = await start()
    online = false
    await add(list, row('2', '2026-01-02', 'refusée'))
    await add(list, row('3', '2026-01-03'))
    online = true
    await list.refresh()
    expect(ids(account.a).sort()).toEqual(['1', '3'])
    expect(ids(list.get())).toEqual(['3', '2', '1'])
    expect(list.status()).toEqual({ waiting: 1, refused: 1 })

    // Corrigée, elle part.
    const fixed = list.get().map((item) => (item.id === '2' ? row('2', '2026-01-02') : item))
    expect(await list.save(list.get(), fixed)).toBe('sent')
    expect(list.status()).toEqual({ waiting: 0, refused: 0 })
  })

  it('ne dit pas « gardé » quand l’appareil est plein et le réseau absent', async () => {
    const list = await start()
    isFull = true
    muted = true
    await expect(add(list, row('2', '2026-01-02'))).rejects.toThrow()
  })

  it('laisse à chacun ses séances sur un appareil partagé', async () => {
    const list = await start()
    online = false
    await add(list, row('2', '2026-01-02'))
    list.forget('a')
    list.close()
    online = true
    expect(list.open('b')).toBe(false)
    await list.refresh()
    expect(list.get()).toEqual([])
    expect(account.b).toBeUndefined()

    list.open('a')
    await list.refresh()
    expect(ids(account.a).sort()).toEqual(['1', '2'])
  })
})

describe('isConfirmed', () => {
  it('attend que le compte ait vraiment la ligne', async () => {
    const app = openApp()
    app.open('confirmation')
    await app.refresh()
    online = false
    await app.save([], [row('a', '2026-12-29')])
    expect(ids(app.get())).toContain('a')
    expect(app.isConfirmed('a')).toBe(false)
    online = true
    await app.refresh()
    expect(app.isConfirmed('a')).toBe(true)
    expect(app.isConfirmed('b')).toBe(false)
  })
})
