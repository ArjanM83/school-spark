// Start: who is going to play? Also the form for a new or changed player.
import { useEffect, useState } from 'react'
import { Avatar, Loading, Modal, StarCount, TopBar, useUnicorn } from '../components/common'
import { Unicorn } from '../components/Unicorn'
import { Lock, Trophy } from '../components/Icons'
import { api, auth, type Player } from '../lib/api'
import { go } from '../lib/router'
import { sfx } from '../lib/sound'

export function Players() {
  const [players, setPlayers] = useState<Player[] | null>(null)
  useEffect(() => {
    api.players().then(setPlayers).catch(() => setPlayers([]))
  }, [])
  return (
    <div className="page">
      <TopBar right={<button className="pill-btn" onClick={() => go('scorebord')}><Trophy /> Scorebord</button>} />
      <div className="hero">
        <div className="logo-row">
          <Unicorn size={96} className="bob" />
          <div>
            <h1 className="logo">School Spark</h1>
            <div className="logo-sub">Oefenen in het land van de eenhoorns</div>
          </div>
        </div>
        <h2 className="question">Wie gaat er oefenen?</h2>
      </div>
      {!players ? (
        <Loading />
      ) : (
        <div className="player-grid">
          {players.map((p) => (
            <button
              key={p.id}
              className="player-card"
              onClick={() => {
                sfx.tap()
                go(`p/${p.id}`)
              }}
            >
              <Avatar k={p.avatar} size={110} />
              <div className="player-name">{p.name}</div>
              <div className="player-meta">
                {p.role === 'ouder' ? <span className="groep-badge ouder">Ouder</span> : <span className="groep-badge">Groep {p.groep}</span>}
                {p.locked && !auth.has(p) ? <Lock size={24} /> : <StarCount n={p.stars} />}
              </div>
            </button>
          ))}
          <button className="player-card add" onClick={() => go('nieuw')}>
            <div className="add-plus">+</div>
            <div className="player-name">Nieuwe speler</div>
          </button>
        </div>
      )}
    </div>
  )
}

const GROEPEN = [1, 2, 3, 4, 5, 6, 7, 8]

export function PlayerForm({ player }: { player?: Player }) {
  const [name, setName] = useState(player?.name ?? '')
  const [groep, setGroep] = useState(player?.groep ?? 4)
  const [avatar, setAvatar] = useState(player?.avatar ?? 'sterretje')
  const [role, setRole] = useState<'kind' | 'ouder'>(player?.role ?? 'kind')
  const [pin, setPin] = useState('')
  const [always, setAlways] = useState(player?.pin_always ?? false)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(false)
  const current = useUnicorn(avatar)
  const save = async () => {
    setError('')
    try {
      if (role === 'ouder' && !player && !/^[0-9]{4,8}$/.test(pin)) throw new Error('Kies een pincode van 4 tot 8 cijfers')
      if (pin && !/^[0-9]{4,8}$/.test(pin)) throw new Error('Een pincode is 4 tot 8 cijfers')
      const p = player
        ? await api.updatePlayer(player.id, { name, groep, avatar, pin: pin || undefined, pin_always: always !== player.pin_always ? always : undefined })
        : await api.createPlayer({ name, groep, role, pin: pin || undefined, pin_always: role === 'ouder' && always })
      auth.moved(p)
      sfx.correct()
      go(`p/${p.id}`)
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <div className="page narrow">
      <TopBar back={() => (player ? go(`p/${player.id}`) : go(''))} title={player ? 'Speler aanpassen' : 'Nieuwe speler'} />
      <div className="card form-card">
        <div className="form-avatar">
          <Unicorn u={current} size={120} className="bob" />
        </div>
        <label className="field">
          <span>Hoe heet je?</span>
          <input autoFocus data-autofocus value={name} maxLength={30} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} placeholder="Naam" />
        </label>
        {!player && (
          <div className="field">
            <span>Wie is het?</span>
            <div className="groep-row">
              <button className={`bubble wide ${role === 'kind' ? 'on' : ''}`} onClick={() => setRole('kind')}>Kind</button>
              <button className={`bubble wide ${role === 'ouder' ? 'on' : ''}`} onClick={() => setRole('ouder')}>Ouder</button>
            </div>
          </div>
        )}
        {(role === 'ouder' || player?.locked) && (
          <label className="field">
            <span>{player ? 'Nieuwe pincode (leeg laten om hem te houden)' : 'Pincode (4 tot 8 cijfers)'}</span>
            <input type="password" inputMode="numeric" autoComplete="new-password" value={pin} maxLength={8}
              onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))} placeholder="••••" />
            {role === 'ouder' && <small className="muted">Met de pincode zie je hoe het met de kinderen gaat. Je eigen scores staan niet op het scorebord.</small>}
          </label>
        )}
        {(role === 'ouder' || player?.locked) && (
          <div className="field">
            <span>Wanneer vragen we de pincode?</span>
            <div className="groep-row">
              <button className={`bubble wide ${always ? '' : 'on'}`} onClick={() => setAlways(false)}>Eén keer per apparaat</button>
              <button className={`bubble wide ${always ? 'on' : ''}`} onClick={() => setAlways(true)}>Altijd</button>
            </div>
            <small className="muted">Kies Altijd als je speelt op een apparaat dat ook van een ander is.</small>
          </div>
        )}
        {role === 'kind' && <div className="field">
          <span>In welke groep zit je?</span>
          <div className="groep-row">
            {GROEPEN.map((g) => (
              <button key={g} className={`bubble ${g === groep ? 'on' : ''}`} onClick={() => setGroep(g)}>
                {g}
              </button>
            ))}
          </div>
        </div>}
        {player && player.unicorns.length > 1 && (
          <div className="field">
            <span>Jouw eenhoorn</span>
            <div className="avatar-row">
              {player.unicorns.map((k) => (
                <button key={k} className={`avatar-choice ${k === avatar ? 'on' : ''}`} onClick={() => setAvatar(k)}>
                  <Avatar k={k} size={60} />
                </button>
              ))}
            </div>
          </div>
        )}
        {error && <div className="error">{error}</div>}
        <div className="form-actions">
          <button className="big-btn pink" onClick={save} disabled={!name.trim()}>
            {player ? 'Opslaan' : 'Klaar!'}
          </button>
        </div>
        {player && (
          <button className="link-btn danger" onClick={() => setConfirm(true)}>
            Speler verwijderen
          </button>
        )}
      </div>
      {confirm && player && (
        <Modal onClose={() => setConfirm(false)}>
          <h2>{player.name} verwijderen?</h2>
          <p>De speler verdwijnt uit de lijst en van het scorebord.</p>
          <div className="form-actions">
            <button className="big-btn grey" onClick={() => setConfirm(false)}>Nee</button>
            <button
              className="big-btn red"
              onClick={async () => {
                await api.deletePlayer(player.id)
                go('')
              }}
            >
              Ja, verwijderen
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
