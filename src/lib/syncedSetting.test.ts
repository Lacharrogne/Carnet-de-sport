import { beforeEach, describe, expect, it } from 'vitest'

import { changedFields, createSyncedSetting } from './syncedSetting'

type Profile = { weight: number; goal: string }
const fallback: Profile = { weight: 70, goal: 'bien-etre' }

let account: Record<string, Profile>
let online: boolean
let stored: Map<string, string>
let saves: number

const openApp = () =>
  createSyncedSetting<Profile>({
    storageKey: 'profil',
    fallback,
    load: async (userId) => {
      if (!online) throw new Error('réseau')
      return account[userId] ?? null
    },
    save: async (patch, userId) => {
      if (!online) throw new Error('réseau')
      saves += 1
      account[userId] = { ...fallback, ...account[userId], ...patch }
    },
    storage: {
      getItem: (key) => stored.get(key) ?? null,
      setItem: (key, value) => void stored.set(key, value),
    },
  })

beforeEach(() => {
  account = {}
  online = true
  stored = new Map()
  saves = 0
})

describe('changedFields', () => {
  it('ne garde que les champs modifiés', () => {
    expect(changedFields({ weight: 70, goal: 'a' }, { weight: 72, goal: 'a' })).toEqual({ weight: 72 })
  })
})

describe('createSyncedSetting', () => {
  it('n’écrit rien en ouvrant l’appli', async () => {
    expect(await openApp().connect('a')).toEqual(fallback)
    expect(saves).toBe(0)
  })

  it('n’écrase pas un autre champ réglé au même moment ailleurs', async () => {
    account.a = { weight: 70, goal: 'endurance' }
    const app = openApp()
    await app.connect('a')
    account.a = { weight: 70, goal: 'performance' }
    await app.set({ ...app.get(), weight: 68 })
    expect(account.a).toEqual({ weight: 68, goal: 'performance' })
  })

  it('signale un envoi raté, puis le renvoie après réouverture', async () => {
    account.a = { weight: 70, goal: 'endurance' }
    const app = openApp()
    let isWaiting = false
    app.subscribe((state) => {
      isWaiting = state.isWaiting
    })
    await app.connect('a')
    online = false
    await app.set({ ...app.get(), weight: 68 })
    expect(isWaiting).toBe(true)

    // Pendant ce temps, l'objectif change sur un autre appareil.
    account.a = { weight: 70, goal: 'performance' }
    online = true
    expect(await openApp().connect('a')).toEqual({ weight: 68, goal: 'performance' })
    expect(account.a).toEqual({ weight: 68, goal: 'performance' })
  })

  it('efface l’avertissement quand le réseau revient', async () => {
    const app = openApp()
    let isWaiting = false
    app.subscribe((state) => {
      isWaiting = state.isWaiting
    })
    await app.connect('a')
    online = false
    await app.set({ weight: 68, goal: 'endurance' })
    online = true
    await app.refresh(() => false)
    expect(isWaiting).toBe(false)
    expect(account.a.weight).toBe(68)
  })

  it('refuse d’ouvrir un compte illisible, puis réessaie', async () => {
    const app = openApp()
    online = false
    await expect(app.connect('a')).rejects.toThrow()
    online = true
    account.a = { weight: 80, goal: 'endurance' }
    expect(await app.connect('a')).toEqual(account.a)
  })

  it('ne mélange pas deux personnes sur le même appareil', async () => {
    account.a = { weight: 90, goal: 'performance' }
    const app = openApp()
    await app.connect('a')
    await app.disconnect()
    expect(await app.connect('b')).toEqual(fallback)
    expect(account.b).toBeUndefined()
  })
})
