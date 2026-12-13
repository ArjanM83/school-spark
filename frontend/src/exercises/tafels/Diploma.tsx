// Tafeldiploma's: the steps towards a tafeltoets, one table at a time.
// Every table has two diplomas of 20 sums (every sum of the table twice):
// the tafeldiploma without a time limit, and after that the sneldiploma
// with a roomy time limit. With the sneldiploma of every table of a test,
// the test opens (Toets.tsx). The round itself is ExamRound of Toets.tsx.
import { useEffect, useState } from 'react'
import { Avatar, Loading, StarIcon, SuperStar, TopBar, formatDate } from '../../components/common'
import { Bolt, Clock, Lock, Medal, Rainbow } from '../../components/Icons'
import { api, secs, type DiplomaKind, type FinishResult, type Player, type Progress, type ToetsInfo } from '../../lib/api'
import { confetti } from '../../lib/confetti'
import { go } from '../../lib/router'
import { sfx } from '../../lib/sound'
import { ExamFailed, ExamRound, type Exam } from './Toets'

export const TABLE_COLORS = ['#ff6fae', '#ff9f43', '#ffc93c', '#4fd8a8', '#36c2c2', '#57b8ff', '#7d8bff', '#9b6bff', '#c86bff', '#ff7ac6']

export const diplomaRoute = (playerId: number, table: number, mode: string) => `p/${playerId}/rekenen/tafels/diploma/${table}/${mode}`
// A Regenboogreis with the sums of one table only; it ends at the diploma of that table.
export const practiseRoute = (playerId: number, table: number) => `p/${playerId}/rekenen/tafels/spel/reis/${table}`

// After a few attempts in a row the child first practises the table in a
// game (DiplomaKind.tries); left is the number of right answers still to go.
function practiseText(kind: DiplomaKind, table: number, left: number): { title: string; text: string } {
  const sums = `${left} ${left === 1 ? 'som' : 'sommen'}`
  return left >= kind.practise
    ? { title: 'Eerst even oefenen!', text: `Je hebt het ${kind.tries} keer geprobeerd. Maak eerst ${sums} van de tafel van ${table} goed in een spel. Dan mag je weer!` }
    : { title: 'Je bent er bijna!', text: `Nog ${sums} van de tafel van ${table} goed in een spel, dan mag je weer.` }
}

// passed: does the player have this diploma of this table?
export function hasDiploma(progress: Progress | null, mode: string, table: number): boolean {
  return !!progress?.diplomas?.[mode]?.[String(table)]?.passed_at
}

export function DiplomaStamp({ mode, size, off }: { mode: string; size: number; off?: boolean }) {
  return mode === 'sneldiploma' ? <Bolt size={size} off={off} /> : <Medal size={size} off={off} />
}

export function DiplomaPage({ player, table, mode, onPlayer }: { player: Player; table: number; mode: string; onPlayer: (p: Player) => void }) {
  const [kinds, setKinds] = useState<DiplomaKind[] | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [run, setRun] = useState(0)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    api.diplomas().then((d) => setKinds(d.kinds)).catch(() => {})
    api.progress(player.id, 'tafels').then(setProgress).catch(() => {})
  }, [player.id, run])
  const back = `p/${player.id}/rekenen/tafels`
  if (!kinds || !progress) return <Loading />
  const index = kinds.findIndex((k) => k.key === mode)
  const kind = kinds[index]
  if (!kind || !(table >= 1 && table <= 10)) {
    return (
      <div className="page narrow">
        <TopBar back={() => go(back)} title="Diploma niet gevonden" />
      </div>
    )
  }
  // A table that is still closed (6 to 9 before the Tafeltoets groep 4).
  if (progress.locked_tables?.[String(table)]) {
    return (
      <div className="page narrow">
        <TopBar back={() => go(back)} title={`${kind.title} tafel van ${table}`} />
        <div className="card empty">De tafel van {table} zit nog op slot. Haal eerst de tafeltoets van de tafels die je nu oefent. Dan gaat deze tafel open!</div>
      </div>
    )
  }
  // The sneldiploma comes after the tafeldiploma of the same table.
  const before = index > 0 ? kinds[index - 1] : null
  const locked = !!before && player.role !== 'ouder' && !hasDiploma(progress, before.key, table)
  const mustPractise = player.role !== 'ouder' && (progress.diplomas?.[kind.key]?.[String(table)]?.practise_left ?? 0) > 0
  if (playing && !locked && !mustPractise) {
    const exam: Exam = {
      mode: kind.key, start: { table }, title: `${kind.title} tafel van ${table}`, count: kind.count,
      limit_ms: kind.limit_ms, max_mistakes: kind.max_mistakes, back,
    }
    const intro = () => {
      setPlaying(false)
      setRun(run + 1)
    }
    const practise = { label: `Oefen de tafel van ${table}`, go: () => { sfx.tap(); go(practiseRoute(player.id, table)) } }
    return (
      <ExamRound key={run} player={player} exam={exam} onPlayer={onPlayer}>
        {({ result, log, total }) => {
          if (result.round.passed) {
            return <Passed player={player} table={table} kind={kind} next={kinds[index + 1]} result={result} total={total} back={() => go(back)} />
          }
          // After this attempt the child may first have to practise.
          const left = player.role === 'ouder' ? 0 : result.practise_left ?? 0
          return left > 0 ? (
            <ExamFailed player={player} result={result} log={log} total={total} again={() => setRun(run + 1)} intro={intro} back={() => go(back)}
              practise={practise} closed={practiseText(kind, table, left)} />
          ) : (
            <ExamFailed player={player} result={result} log={log} total={total} again={() => setRun(run + 1)} intro={intro} back={() => go(back)} />
          )
        }}
      </ExamRound>
    )
  }
  const stand = progress.diplomas?.[kind.key]?.[String(table)]
  const practiseLeft = locked || player.role === 'ouder' || stand?.passed_at ? 0 : stand?.practise_left ?? 0
  const closed = practiseLeft > 0 ? practiseText(kind, table, practiseLeft) : null
  const hearts = kind.max_mistakes + 1
  const timed = kind.limit_ms > 0
  return (
    <div className="page narrow">
      <TopBar back={() => go(back)} title={kind.title} />
      <div className="card toets-intro">
        <div className="ti-head">
          <div className="diploma-badge table" style={{ ['--c' as string]: TABLE_COLORS[table - 1] }}>
            <span className="db-num">{table}</span>
            <span>tafel</span>
          </div>
          <div>
            <h1 className="ti-title">{kind.title}: tafel van {table}</h1>
            <div className="ti-text">
              {timed ? `Je kent de tafel van ${table} al. Lukt het ook vlot?` : `Laat zien dat je de tafel van ${table} kent. Rustig aan, je hebt alle tijd!`}
            </div>
          </div>
        </div>
        <ul className="ti-rules">
          <li><b>{kind.count} sommen</b>: elke som van de tafel van {table} twee keer, door elkaar.</li>
          {timed ? (
            <>
              <li><Clock size={20} /> Elke som binnen <b>{secs(kind.limit_ms, kind.limit_ms % 1000 ? 1 : 0)}</b>.</li>
              <li>Je antwoord telt meteen als je het laatste cijfer typt. Kijk dus goed!</li>
            </>
          ) : (
            <li>Er loopt <b>geen klok</b>. Denk rustig na en druk op OK als je het antwoord weet.</li>
          )}
          <li>
            {kind.max_mistakes === 0
              ? <>Je hebt <b>1 hartje</b>: één fout en het stopt.</>
              : <>Je mag <b>{kind.max_mistakes} {kind.max_mistakes === 1 ? 'foutje' : 'foutjes'}</b> maken. Bij {hearts} fouten stopt het.</>}
          </li>
        </ul>
        <div className="prize-box stamp-box">
          <DiplomaStamp mode={kind.key} size={64} off={!stand?.passed_at} />
          <div className="pb-title">
            {stand?.passed_at ? `Gehaald op ${formatDate(stand.passed_at)}!` : 'Haal je het? Dan krijg je deze stempel en 3 sterren.'}
          </div>
        </div>
        {stand && stand.attempts > 0 && !stand.passed_at && (
          <div className="ti-stand">
            <span className="stat">Beste poging: {stand.best_correct} van de {kind.count} goed</span>
            <span className="stat">{stand.attempts} keer gedaan</span>
          </div>
        )}
        {locked && before ? (
          <>
            <div className="lock-box">
              <Lock size={44} />
              <div>
                <b>Dit diploma zit nog op slot.</b>
                <div>Haal eerst het {before.title.toLowerCase()} van de tafel van {table}.</div>
              </div>
            </div>
            <div className="form-actions wrap">
              <button className="big-btn pink" onClick={() => { sfx.tap(); go(diplomaRoute(player.id, table, before.key)) }}>Naar het {before.title.toLowerCase()}</button>
            </div>
          </>
        ) : closed ? (
          <>
            <div className="lock-box">
              <Rainbow size={44} />
              <div>
                <b>{closed.title}</b>
                <div>{closed.text}</div>
              </div>
            </div>
            <div className="form-actions wrap">
              <button className="big-btn pink" onClick={() => { sfx.tap(); go(practiseRoute(player.id, table)) }}>Oefen de tafel van {table}</button>
              <button className="big-btn grey" onClick={() => go(back)}>Ander spel</button>
            </div>
          </>
        ) : (
          <div className="form-actions wrap">
            <button className="big-btn pink" onClick={() => { sfx.tap(); setPlaying(true) }}>{stand?.passed_at ? 'Nog een keer' : 'Start'}</button>
            <button className="big-btn grey" onClick={() => go(back)}>Eerst oefenen</button>
          </div>
        )}
      </div>
    </div>
  )
}

// Passed shows the diploma and what comes next: the sneldiploma of the
// same table, or how far the test still is.
function Passed({ player, table, kind, next, result, total, back }: {
  player: Player; table: number; kind: DiplomaKind; next?: DiplomaKind; result: FinishResult; total: number; back: () => void
}) {
  const r = result.round
  const [progress, setProgress] = useState<Progress | null>(null)
  const [toetsen, setToetsen] = useState<ToetsInfo[]>([])
  useEffect(() => {
    api.progress(player.id, 'tafels').then(setProgress).catch(() => {})
    api.toetsen().then(setToetsen).catch(() => {})
  }, [player.id])
  useEffect(() => {
    sfx.end()
    const t1 = setTimeout(() => { sfx.fanfare(); confetti(220) }, 500)
    return () => clearTimeout(t1)
  }, [])
  const today = new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })
  // The first test this table counts for that is not passed yet.
  const toets = toetsen.find((t) => t.need.includes(table) && !progress?.toetsen?.[t.key]?.passed_at)
  const stand = toets ? progress?.toetsen?.[toets.key] : undefined
  return (
    <div className="page narrow result">
      <TopBar back={back} title="Gehaald!" />
      <div className="diploma pop-in">
        <div className="dip-ribbon">{kind.title}</div>
        <Avatar k={player.avatar} size={110} />
        <div className="dip-title">Tafel van {table}</div>
        <div className="dip-name">{player.name}</div>
        <div className="dip-text">
          heeft {r.mistakes > 0 ? `${r.correct} van de ${total}` : `alle ${total}`} sommen goed gemaakt{kind.limit_ms > 0 ? `, gemiddeld in ${secs(r.avg_ms)} per som` : ''}.
        </div>
        <div className="dip-stamp"><DiplomaStamp mode={kind.key} size={84} /></div>
        <div className="dip-stars">{[0, 1, 2].map((i) => <StarIcon key={i} size={44} />)}{r.stars >= 4 && <SuperStar size={64} className="pop-in" />}</div>
        {r.stars >= 4 && <div className="dip-super">Met de <b>superster</b>: alles goed én supersnel!</div>}
        <div className="dip-date">{today}</div>
      </div>
      {next ? (
        <div className="card next-step">
          <DiplomaStamp mode={next.key} size={56} off />
          <div>
            <b>Nu mag je voor het {next.title.toLowerCase()} van de tafel van {table}!</b>
            <div>Dezelfde sommen, maar nu met een klok.</div>
          </div>
        </div>
      ) : toets && stand ? (
        <div className="card next-step">
          {stand.have < stand.need ? <Lock size={56} /> : <StarIcon size={56} />}
          <div>
            {stand.have < stand.need ? (
              <>
                <b>Je hebt nu {stand.have} van de {stand.need} sneldiploma's.</b>
                <div>Nog {stand.need - stand.have} en dan mag je de {toets.title} doen!</div>
                {!stand.locked && <div>Als ouder mag je de toets nu al proberen.</div>}
              </>
            ) : (
              <>
                <b>Je hebt alle sneldiploma's!</b>
                <div>Je mag nu de {toets.title} doen.</div>
              </>
            )}
          </div>
        </div>
      ) : null}
      <div className="form-actions wrap">
        {next && <button className="big-btn pink" onClick={() => { sfx.tap(); go(diplomaRoute(player.id, table, next.key)) }}>Naar het {next.title.toLowerCase()}</button>}
        {!next && toets && stand && !stand.locked && (
          <button className="big-btn pink" onClick={() => { sfx.tap(); go(`p/${player.id}/rekenen/tafels/toets/${toets.key}`) }}>Naar de toets</button>
        )}
        <button className="big-btn purple" onClick={back}>{next || (stand && !stand.locked) ? 'Terug' : 'Naar de diploma\'s'}</button>
      </div>
    </div>
  )
}
