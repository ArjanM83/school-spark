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
import { useEffect, useState } from 'react'
import { CatalogContext, Loading, Sky, StarDefs, TopBar } from './components/common'
import { PinPad } from './components/PinPad'
import { DiplomaPage } from './exercises/tafels/Diploma'
import { TafelKaart } from './exercises/tafels/Kaart'
import { TafelsPlay } from './exercises/tafels/Play'
import { TafelsSetup } from './exercises/tafels/Setup'
import { HeksPage } from './exercises/tafels/heks/Heks'
import { ToetsPage } from './exercises/tafels/Toets'
import type { SubjectKey } from './exercises/registry'
import { api, auth, type Player, type UnicornDef } from './lib/api'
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
  const [version, setVersion] = useState('')
  useEffect(() => {
    api.catalog().then((c) => setCatalog(c.unicorns)).catch(() => {})
    api.session().then((s) => setVersion(s.version_date)).catch(() => {})
  }, [])
  return (
    <CatalogContext.Provider value={catalog}>
      <StarDefs />
      <Sky />
      <main className="main">
        <Routes route={route} />
      </main>
      {version && <footer className="version">Versie {version}</footer>}
    </CatalogContext.Provider>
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
  const [player, setPlayer] = useState<Player | null>(null)
  const [missing, setMissing] = useState(false)
  const [, setUnlocked] = useState(0)
  useEffect(() => {
    api.player(id).then(setPlayer).catch(() => setMissing(true))
  }, [id])
  // The server no longer knows the token (restart, 12 hours): ask the pin again.
  useEffect(() => {
    const on = () => setUnlocked((n) => n + 1)
    window.addEventListener('auth-lost', on)
    return () => window.removeEventListener('auth-lost', on)
  }, [])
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
