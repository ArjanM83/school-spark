// Eenhoornstal: the collection. Tap an unlocked unicorn to make it yours.
import { useContext, useState } from 'react'
import { CatalogContext, StarCount, StarIcon, TopBar } from '../components/common'
import { Unicorn } from '../components/Unicorn'
import { api, type Player } from '../lib/api'
import { go } from '../lib/router'
import { sfx } from '../lib/sound'

export function Stable({ player, onPlayer }: { player: Player; onPlayer: (p: Player) => void }) {
  const catalog = useContext(CatalogContext)
  const [busy, setBusy] = useState(false)
  const next = catalog.find((u) => u.need > player.stars)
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
      <div className="stable-grid">
        {catalog.map((u, i) => {
          const have = player.unicorns.includes(u.key)
          const mine = u.key === player.avatar
          return (
            <button
              key={u.key}
              className={`stable-card pop-in ${have ? '' : 'locked'} ${mine ? 'mine' : ''}`}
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
    </div>
  )
}
