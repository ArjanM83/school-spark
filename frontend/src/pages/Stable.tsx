// Eenhoornstal: the collection. Tap an unlocked unicorn to make it yours.
// The superspeciale unicorns have a section of their own below the stable.
import { useContext, useState } from 'react'
import { CatalogContext, StarCount, StarIcon, TopBar } from '../components/common'
import { Unicorn } from '../components/Unicorn'
import { api, type Player, type UnicornDef } from '../lib/api'
import { go } from '../lib/router'
import { sfx } from '../lib/sound'

export function Stable({ player, onPlayer }: { player: Player; onPlayer: (p: Player) => void }) {
  const catalog = useContext(CatalogContext)
  const [busy, setBusy] = useState(false)
  const next = catalog.find((u) => u.need > player.stars)
  const normal = catalog.filter((u) => !u.special)
  const special = catalog.filter((u) => u.special)
  const choose = async (key: string) => {
    if (busy || key === player.avatar) return
    setBusy(true)
    try {
      onPlayer(await api.updatePlayer(player.id, { name: player.name, groep: player.groep, avatar: key }))
      sfx.correct()
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="page">
      <TopBar back={() => go(`p/${player.id}`)} title={`De eenhoorns van ${player.name}`} right={<StarCount n={player.stars} />} />
      <div className="card stable-intro">
        Je hebt <b>{player.unicorns.length}</b> van de <b>{catalog.length}</b> eenhoorns.{' '}
        {next ? (
          <>Verdien sterren met de spellen: met <b>{next.need}</b> sterren komt <b>{next.name}</b> erbij!</>
        ) : (
          <>Je hebt ze allemaal. Wauw!</>
        )}
        <div className="muted">Tik op een eenhoorn om hem te kiezen.</div>
      </div>
      <Grid list={normal} player={player} choose={choose} />
      {special.length > 0 && (
        <>
          <div className="card stable-intro special-intro">
            <b>Superspeciale eenhoorns</b>
            <div>
              Je hebt er <b>{special.filter((u) => player.unicorns.includes(u.key)).length}</b> van de <b>{special.length}</b>.
              Ze glinsteren, stralen en hebben de mooiste spulletjes. Daar heb je heel veel sterren voor nodig!
            </div>
          </div>
          <Grid list={special} player={player} choose={choose} />
        </>
      )}
    </div>
  )
}

function Grid({ list, player, choose }: { list: UnicornDef[]; player: Player; choose: (key: string) => void }) {
  return (
    <div className="stable-grid">
      {list.map((u, i) => {
        const have = player.unicorns.includes(u.key)
        const mine = u.key === player.avatar
        return (
          <button
            key={u.key}
            className={`stable-card pop-in ${have ? '' : 'locked'} ${mine ? 'mine' : ''} ${u.special ? 'special' : ''}`}
            style={{ animationDelay: `${i * 0.04}s` }}
            disabled={!have}
            onClick={() => choose(u.key)}
          >
            {mine && <span className="mine-badge">Jouw eenhoorn</span>}
            <Unicorn u={u} size={110} locked={!have} className={mine ? 'bob' : ''} />
            <div className="stable-name">{have ? u.name : '???'}</div>
            {!have && (
              <div className="stable-need"><StarIcon size={18} /> {u.need}</div>
            )}
          </button>
        )
      })}
    </div>
  )
}
