// The pin of a protected profile (the parent), with the same number pad as
// the games. The right pin gives a token that this device keeps, or only until the profile is
// left when it asks for its pin every time (see auth in lib/api.ts).
import { useEffect, useState } from 'react'
import { api, auth, type Player } from '../lib/api'
import { go } from '../lib/router'
import { sfx } from '../lib/sound'
import { Avatar, NumPad, TopBar } from './common'
import { Lock } from './Icons'

export function PinPad({ player, onUnlock }: { player: Player; onUnlock: () => void }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const check = async (p: string) => {
    if (p.length < 4 || busy) return
    setBusy(true)
    try {
      const res = await api.unlock(player.id, p)
      auth.set(player, res.token)
      sfx.correct()
      onUnlock()
    } catch (e) {
      sfx.wrong()
      setError((e as Error).message)
      setPin('')
    } finally {
      setBusy(false)
    }
  }

  const key = (k: string) => {
    if (busy) return
    setError('')
    if (k === 'ok') return void check(pin)
    if (k === 'del') return setPin(pin.slice(0, -1))
    if (pin.length >= 8) return
    sfx.tap()
    setPin(pin + k)
  }

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) key(e.key)
      else if (e.key === 'Backspace') key('del')
      else if (e.key === 'Enter') key('ok')
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  return (
    <div className="page narrow">
      <TopBar back={() => go('')} title={player.name} />
      <div className="card pin-card">
        <div className="pin-head">
          <Avatar k={player.avatar} size={90} />
          <div>
            <h2 className="pin-title"><Lock size={26} /> Pincode</h2>
            <div className="muted">Dit profiel is van {player.name}.</div>
          </div>
        </div>
        <div className={`pin-dots ${error ? 'shake' : ''}`}>
          {Array.from({ length: Math.max(4, pin.length) }, (_, i) => (
            <span key={i} className={`pin-dot ${i < pin.length ? 'on' : ''}`} />
          ))}
        </div>
        {error && <div className="error center">{error}</div>}
        <NumPad onKey={key} disabled={busy} />
      </div>
    </div>
  )
}
