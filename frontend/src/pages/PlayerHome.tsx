// A player's home: pick a subject (rekenen, taal), and per subject the
// exercises of the player's groep.
import { Avatar, StarCount, TopBar } from '../components/common'
import { Eye, Gear, Lock, MapIcon, Trophy } from '../components/Icons'
import { exercisesFor, SUBJECTS, type SubjectKey } from '../exercises/registry'
import { auth, type Player } from '../lib/api'
import { go } from '../lib/router'
import { sfx } from '../lib/sound'

export function PlayerHome({ player }: { player: Player }) {
  const ouder = player.role === 'ouder'
  return (
    <div className="page">
      <TopBar
        back={() => go('')}
        right={<>
          {/* A pin profile stays open on this device until it is locked here. */}
          {player.locked && (
            <button className="icon-btn" title="Vergrendel op dit apparaat" onClick={async () => { sfx.tap(); await auth.lock(player.id); go('') }}>
              <Lock size={26} />
            </button>
          )}
          <StarCount n={player.stars} />
        </>}
      />
      <div className="greeting">
        <button className="avatar-btn" onClick={() => go(`p/${player.id}/stal`)} title="Mijn eenhoorns">
          <Avatar k={player.avatar} size={130} />
        </button>
        <div>
          <h1 className="hello">Hoi {player.name}!</h1>
          <div className="hello-sub">
            {ouder ? <span className="groep-badge ouder">Ouder</span> : <span className="groep-badge">Groep {player.groep}</span>} Wat wil je vandaag oefenen?
          </div>
        </div>
      </div>
      {ouder && (
        <button className="card ouder-card" onClick={() => go(`p/${player.id}/ouder`)}>
          <span className="oc-icon"><Eye size={44} /></span>
          <span>
            <b>Hoe gaat het met de kinderen?</b>
            <span className="muted">Live meekijken, scores, snelheid en vooruitgang, toetsen en cadeaus.</span>
          </span>
          <span className="go-chip">Bekijken ›</span>
        </button>
      )}
      <div className="subject-grid">
        {SUBJECTS.map((s) => {
          const list = exercisesFor(s.key, player.groep)
          const open = list.some((e) => e.available)
          return (
            <button
              key={s.key}
              className={`subject-card ${open ? '' : 'soon'}`}
              style={{ ['--accent' as string]: s.color }}
              onClick={() => {
                sfx.tap()
                go(`p/${player.id}/${s.key}`)
              }}
            >
              <div className="subject-icon">{s.icon}</div>
              <div className="subject-title">{s.title}</div>
              <div className="subject-tag">{s.tagline}</div>
              {!open && <div className="soon-ribbon">Binnenkort</div>}
            </button>
          )
        })}
      </div>
      <div className="quick-row">
        <button className="quick-btn" onClick={() => go(`p/${player.id}/stal`)}>
          <span className="qi"><Avatar k={player.avatar} size={30} /></span> Mijn eenhoorns <b>{player.unicorns.length}</b>
        </button>
        <button className="quick-btn" onClick={() => go(`scorebord/${player.id}`)}>
          <span className="qi"><Trophy size={28} /></span> Scorebord
        </button>
        <button className="quick-btn" onClick={() => go(`p/${player.id}/rekenen/tafels/kaart`)}>
          <span className="qi"><MapIcon size={28} /></span> Tafelkaart
        </button>
        <button className="quick-btn subtle" onClick={() => go(`p/${player.id}/bewerk`)}>
          <span className="qi"><Gear size={28} /></span> Aanpassen
        </button>
      </div>
    </div>
  )
}

export function SubjectPage({ player, subject }: { player: Player; subject: SubjectKey }) {
  const s = SUBJECTS.find((x) => x.key === subject) ?? SUBJECTS[0]
  const list = exercisesFor(subject, player.groep)
  return (
    <div className="page">
      <TopBar back={() => go(`p/${player.id}`)} title={`${s.title} · groep ${player.groep}`} right={<StarCount n={player.stars} />} />
      <h2 className="section-title">Kies een oefening</h2>
      {list.length === 0 && <div className="card empty">Voor groep {player.groep} staan hier nog geen oefeningen. Die komen eraan!</div>}
      <div className="exercise-grid">
        {list.map((e) => (
          <button
            key={e.key}
            className={`exercise-card ${e.available ? '' : 'soon'}`}
            style={{ ['--accent' as string]: s.color }}
            disabled={!e.available}
            onClick={() => {
              sfx.tap()
              go(`p/${player.id}/${subject}/${e.key}`)
            }}
          >
            <div className="exercise-title">{e.title}</div>
            <div className="exercise-tag">{e.tagline}</div>
            {e.available ? <div className="go-chip">Spelen ›</div> : <div className="soon-chip">Binnenkort</div>}
          </button>
        ))}
      </div>
    </div>
  )
}
