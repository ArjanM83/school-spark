// Routes (in the URL hash):
//   #/                                   who is playing?
//   #/nieuw                              new player
//   #/scorebord[/<player>]               scoreboard
//   #/p/<id>                             the player's home: subjects
//   #/p/<id>/bewerk                      change the player
//   #/p/<id>/stal                        the unicorn collection
//   #/p/<id>/ouder                       parent profile: how the children do, live
//   #/p/<id>/<subject>                   exercises of a subject
//   #/p/<id>/rekenen/tafels              keersommen: tables and game
//   #/p/<id>/rekenen/tafels/spel/<mode>  a round
//   #/p/<id>/rekenen/tafels/spel/heks[/<story>]  Heksenbos: the stories, or one story
//   #/p/<id>/rekenen/tafels/toets/<key>  a times-tables test
//   #/p/<id>/rekenen/tafels/diploma/<table>/<mode>  a diploma of one table
//   #/p/<id>/rekenen/tafels/kaart        tafelkaart
// A player with a pin (the parent) asks for it before any of its pages.
//
// Going to another page never shows an empty page in between: the page the
// player was on stays in view until the next one has its data (Pages).
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CatalogContext, HoldContext, Loading, Sky, StarDefs, TopBar, Waiting, type Hold } from './components/common'
import { PinPad } from './components/PinPad'
import { DiplomaPage } from './exercises/tafels/Diploma'
import { TafelKaart } from './exercises/tafels/Kaart'
import { TafelsPlay } from './exercises/tafels/Play'
import { TafelsSetup } from './exercises/tafels/Setup'
import { HeksPage } from './exercises/tafels/heks/Heks'
import { ToetsPage } from './exercises/tafels/Toets'
import type { SubjectKey } from './exercises/registry'
import { api, auth, knownPlayer, remember, type Player, type UnicornDef } from './lib/api'
import { dbg } from './lib/debug' // TEMPORARY
import { clearPresence, setPresence } from './lib/presence'
import { go, useRoute } from './lib/router'
import { Ouder } from './pages/Ouder'
import { PlayerHome, SubjectPage } from './pages/PlayerHome'
import { PlayerForm, Players } from './pages/Players'
import { Scoreboard } from './pages/Scoreboard'
import { Stable } from './pages/Stable'

const MODE_NAMES: Record<string, string> = { reis: 'Regenboogreis', jacht: 'Sterrenjacht', lastig: 'Lastige sommen' }

export function App() {
  const route = useRoute()
  const [catalog, setCatalog] = useState<UnicornDef[]>([])
  const [catalogDone, setCatalogDone] = useState(false)
  const [version, setVersion] = useState('')
  useEffect(() => {
    api.catalog().then((c) => setCatalog(c.unicorns)).catch(() => {}).finally(() => setCatalogDone(true))
    api.session().then((s) => setVersion(s.version_date)).catch(() => {})
  }, [])
  return (
    <CatalogContext.Provider value={catalog}>
      <StarDefs />
      <Sky />
      <main className="main">
        <Pages route={route} wait={!catalogDone} />
      </main>
      {version && <footer className="version">Versie {version}</footer>}
    </CatalogContext.Provider>
  )
}

// How long the page before stays in view while the next one waits for its
// data. After that the next page shows anyway, with the loading sign.
const HOLD_MS = 500

type Shown = { key: string; route: string[]; late: boolean }

// Pages draws the page of the route. A new route is first drawn out of
// sight, next to the page in view; it takes over when nothing in it is
// waiting any more (useWaiting, <Loading />), which for a page without data
// is before the browser paints. wait keeps every page back (the app itself
// is still loading).
function Pages({ route, wait }: { route: string[]; wait: boolean }) {
  const key = route.join('/')
  const [shown, setShown] = useState<Shown | null>(null)
  const current = useRef(key)
  current.current = key
  const waiting = shown?.key !== key
  // A page that was left before it was ready may still report: ignore it.
  const show = (k: string, r: string[], late: boolean) => {
    dbg(`show '${k}' late=${late} current='${current.current}'`)
    if (current.current === k) setShown((s) => (s?.key === k ? s : { key: k, route: r, late }))
  }
  useEffect(() => {
    if (!waiting) return
    const t = window.setTimeout(() => show(key, route, true), HOLD_MS)
    return () => window.clearTimeout(t)
  }, [key, waiting]) // eslint-disable-line react-hooks/exhaustive-deps
  // A new page starts at the top (not the first one: a reload keeps its place).
  const before = useRef<string | null>(null)
  useLayoutEffect(() => {
    if (!shown) return
    if (before.current !== null && before.current !== shown.key) window.scrollTo(0, 0)
    before.current = shown.key
  }, [shown])
  return (
    <>
      {shown && <Layer key={shown.key} route={shown.route} visible late={shown.late} wait={wait} />}
      {waiting && <Layer key={key} route={route} visible={false} late={false} wait={wait} onReady={() => show(key, route, false)} />}
    </>
  )
}

// Layer is one page, in view or still out of sight. It counts what is
// waiting in it and reports when that is nothing.
function Layer({ route, visible, late, wait, onReady }: { route: string[]; visible: boolean; late: boolean; wait: boolean; onReady?: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const count = useRef(0)
  const ready = useRef(onReady)
  ready.current = onReady
  const hold = useMemo<Hold>(() => ({
    enter: () => {
      count.current++
    },
    leave: () => {
      count.current--
      // One loading sign may make room for the next in the same update:
      // look again when that update is done.
      if (count.current === 0) queueMicrotask(() => count.current === 0 && ready.current?.())
    },
  }), [])
  // Runs after the effects of the page itself, so the count is complete.
  useLayoutEffect(() => {
    const k = route.join('/')
    dbg(`layer mount '${k}' visible=${visible} waiting=${count.current}`)
    if (count.current === 0) ready.current?.()
    return () => dbg(`layer unmount '${k}'`)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // A field that asks for the cursor could not take it while out of sight.
  useLayoutEffect(() => {
    if (visible) box.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [visible])
  return (
    <HoldContext.Provider value={hold}>
      <div ref={box} className={late ? 'late' : undefined} style={visible ? undefined : { display: 'none' }}>
        {wait && <Waiting />}
        <Routes route={route} />
      </div>
    </HoldContext.Provider>
  )
}

function Routes({ route }: { route: string[] }) {
  const [a, b, c, d, e, f, g] = route
  if (a === 'nieuw') return <PlayerForm />
  if (a === 'scorebord') return <Scoreboard playerId={b ? Number(b) : undefined} />
  if (a === 'p' && b) return <PlayerRoutes id={Number(b)} rest={[c, d, e, f, g]} />
  return <Start />
}

// The start page forgets an opened pin profile.
function Start() {
  useEffect(() => {
    auth.clear()
    clearPresence()
  }, [])
  return <Players />
}

function viewName(rest: (string | undefined)[]): string {
  const [c, d, e, f, g] = rest
  if (!c) return 'Startscherm'
  if (c === 'stal') return 'Bekijkt de eenhoorns'
  if (c === 'bewerk') return 'Past het profiel aan'
  if (c === 'rekenen' && d === 'tafels') {
    if (e === 'spel' && f === 'heks') return g ? 'Speelt Heksenbos' : 'Kiest een verhaal in het Heksenbos'
    if (e === 'spel') return `Speelt ${MODE_NAMES[f ?? ''] ?? 'een spel'}`
    if (e === 'toets') return `Doet de tafeltoets groep ${(f ?? '').replace('toets', '')}`
    if (e === 'diploma') return `Bij het ${g === 'sneldiploma' ? 'sneldiploma' : 'tafeldiploma'} van de tafel van ${f ?? ''}`
    if (e === 'kaart') return 'Bekijkt de tafelkaart'
    return 'Kiest tafels en een spel'
  }
  if (c === 'rekenen') return 'Kiest een rekenoefening'
  if (c === 'taal') return 'Kijkt bij taal'
  return 'In de app'
}

function PlayerRoutes({ id, rest }: { id: number; rest: (string | undefined)[] }) {
  // The start page has read every player, so this page opens at once.
  const [player, setPlayerState] = useState<Player | null>(() => knownPlayer(id) ?? null)
  const setPlayer = (p: Player) => setPlayerState(remember(p))
  const [missing, setMissing] = useState(false)
  const [, setUnlocked] = useState(0)
  useEffect(() => {
    if (!knownPlayer(id)) api.player(id).then(setPlayerState).catch(() => setMissing(true))
  }, [id])
  // The server no longer knows the token (restart, 12 hours): ask the pin again.
  useEffect(() => {
    const on = () => setUnlocked((n) => n + 1)
    window.addEventListener('auth-lost', on)
    return () => window.removeEventListener('auth-lost', on)
  }, [])
  useEffect(() => {
    dbg(`playerroutes mount id=${id} known=${!!knownPlayer(id)} locked=${knownPlayer(id)?.locked} token=${auth.has(id)}`)
    return () => dbg(`playerroutes unmount id=${id}`)
  }, [id])
  const view = viewName(rest)
  useEffect(() => {
    if (player && player.role !== 'ouder') setPresence(id, view)
  }, [player, id, view])
  if (missing) {
    return (
      <div className="page narrow">
        <TopBar back={() => go('')} title="Speler niet gevonden" />
      </div>
    )
  }
  if (!player) return <Loading />
  if (player.locked && !auth.has(player.id)) {
    return <PinPad player={player} onUnlock={() => setUnlocked((n) => n + 1)} />
  }
  const [c, d, e, f, g] = rest
  if (c === 'bewerk') return <PlayerForm player={player} />
  if (c === 'stal') return <Stable player={player} onPlayer={setPlayer} />
  if (c === 'ouder' && player.role === 'ouder') return <Ouder player={player} />
  if (c === 'rekenen' && d === 'tafels') {
    if (e === 'spel' && f === 'heks') return <HeksPage player={player} storyKey={g} onPlayer={setPlayer} />
    if (e === 'spel' && f) return <TafelsPlay player={player} mode={f} onPlayer={setPlayer} />
    if (e === 'toets' && f) return <ToetsPage player={player} toetsKey={f} onPlayer={setPlayer} />
    if (e === 'diploma' && f && g) return <DiplomaPage key={`${f}/${g}`} player={player} table={Number(f)} mode={g} onPlayer={setPlayer} />
    if (e === 'kaart') return <TafelKaart player={player} />
    return <TafelsSetup player={player} onPlayer={setPlayer} />
  }
  if (c === 'rekenen' || c === 'taal') return <SubjectPage player={player} subject={c as SubjectKey} />
  return <PlayerHome player={player} />
}
