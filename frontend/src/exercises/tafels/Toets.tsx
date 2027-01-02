// Tafeltoets: a fixed list of sums (from the server), a time limit per sum
// and a number of mistakes allowed. It is meant to be hard: only a child
// who knows every sum by heart passes. The answer is checked as soon as it
// has as many digits as the right answer, so there is no OK key.
// A wrong answer or running out of time costs a heart; with no hearts left
// the test stops. The server checks the time limit too.
//
// A child may start a test once it has the sneldiploma of every table of
// the test (Diploma.tsx); until then the page shows what is still needed.
// ExamRound, the round itself, also runs the diplomas: without a time
// limit there is no clock and the answer is given with the OK key.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Avatar, Loading, MissingDigit, Modal, NumPad, StarIcon, SuperStar, TopBar, formatDate } from '../../components/common'
import { Clock, Gift, Lock, Rainbow } from '../../components/Icons'
import { api, secs, type FinishResult, type Player, type Progress, type ToetsInfo, type ToetsSettings } from '../../lib/api'
import { confetti } from '../../lib/confetti'
import { setPresence } from '../../lib/presence'
import { go } from '../../lib/router'
import { sfx } from '../../lib/sound'
import { missesDigit, parseItem, type Sum } from './questions'

type Phase = 'intro' | 'count' | 'play' | 'done'
export type Logged = { s: Sum; given: string; correct: boolean; ms: number; late: boolean }

// Exam is what ExamRound needs to know of a test or a diploma.
export type Exam = {
  mode: string // the mode of the round
  start: unknown // settings sent when the round starts (a diploma: the table)
  title: string
  count: number
  limit_ms: number // 0: no time limit, the answer is given with OK
  max_mistakes: number
  back: string // where the back button goes
}

export function ToetsPage({ player, toetsKey, onPlayer }: { player: Player; toetsKey: string; onPlayer: (p: Player) => void }) {
  const [toets, setToets] = useState<ToetsInfo | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [run, setRun] = useState(0)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    api.toetsen().then((ts) => setToets(ts.find((t) => t.key === toetsKey) ?? null)).catch(() => {})
    api.progress(player.id, 'tafels').then(setProgress).catch(() => {})
  }, [player.id, toetsKey, run])
  if (!toets || !progress) return <Loading />
  const back = `p/${player.id}/rekenen/tafels`
  if (playing && !progress.toetsen?.[toets.key]?.locked) {
    const exam: Exam = { mode: toets.key, start: {}, title: toets.title, count: toets.count, limit_ms: toets.limit_ms, max_mistakes: toets.max_mistakes, back }
    const intro = () => {
      setPlaying(false)
      setRun(run + 1)
    }
    return (
      <ExamRound key={run} player={player} exam={exam} onPlayer={onPlayer}>
        {({ result, log, total }) => (
          <ToetsResult player={player} toets={toets} result={result} log={log} total={total} again={() => setRun(run + 1)} intro={intro} back={() => go(back)} />
        )}
      </ExamRound>
    )
  }
  return <Intro player={player} toets={toets} progress={progress} start={() => setPlaying(true)} />
}

function tablesText(t: ToetsInfo): string {
  const list = (n: number[]) => (n.length > 1 ? `${n.slice(0, -1).join(', ')} en ${n[n.length - 1]}` : `${n[0]}`)
  if (t.focus && t.focus.length > 0) return `Vooral de tafels van ${list(t.focus)}, en ook ${t.extra} sommen van ${list(t.tables)}.`
  return `Alle sommen van de tafels van ${list(t.tables)}.`
}

function Intro({ player, toets, progress, start }: { player: Player; toets: ToetsInfo; progress: Progress; start: () => void }) {
  const stand = progress.toetsen?.[toets.key]
  const hearts = toets.max_mistakes + 1
  return (
    <div className="page narrow">
      <TopBar back={() => go(`p/${player.id}/rekenen/tafels`)} title={toets.title} />
      <div className="card toets-intro">
        <div className="ti-head">
          <div className="diploma-badge">
            <StarIcon size={40} />
            <span>Groep {toets.groep}</span>
          </div>
          <div>
            <h1 className="ti-title">{toets.title}</h1>
            <div className="ti-text">{tablesText(toets)}</div>
          </div>
        </div>
        <ul className="ti-rules">
          <li><b>{toets.count} sommen</b>, door elkaar.</li>
          <li><Clock size={20} /> Elke som binnen <b>{secs(toets.limit_ms, toets.limit_ms % 1000 ? 1 : 0)}</b>. Dus niet tellen: je moet het antwoord meteen weten!</li>
          <li>
            Je hebt <b>{hearts} {hearts === 1 ? 'hartje' : 'hartjes'}</b>
            {hearts === 1 ? ': één fout en de toets stopt.' : `: bij ${hearts} fouten stopt de toets.`}
          </li>
          <li>Je antwoord telt meteen als je het laatste cijfer typt. Kijk dus goed!</li>
        </ul>
        {toets.prize.title || toets.prize.has_image ? (
          <div className="prize-box">
            <div className="pb-label"><Gift size={30} /> Haal je de toets? Dan krijg je:</div>
            {toets.prize.has_image && <img className="pb-img" src={api.prizeUrl(toets.key, toets.prize.updated)} alt={toets.prize.title} />}
            {toets.prize.title && <div className="pb-title">{toets.prize.title}</div>}
          </div>
        ) : null}
        {stand && stand.attempts > 0 && (
          <div className="ti-stand">
            {stand.passed_at ? (
              <span className="stat good">Gehaald op {formatDate(stand.passed_at)}!</span>
            ) : (
              <span className="stat">Beste poging: {stand.best_correct} van de {toets.count} goed</span>
            )}
            <span className="stat">{stand.attempts} {stand.attempts === 1 ? 'keer' : 'keer'} gedaan</span>
          </div>
        )}
        {stand?.locked ? (
          <>
            <div className="lock-box">
              <Lock size={44} />
              <div>
                <b>Deze toets zit nog op slot.</b>
                <div>Haal eerst van elke tafel het sneldiploma. Je hebt er nu <b>{stand.have} van de {stand.need}</b>.</div>
              </div>
            </div>
            <div className="form-actions wrap">
              <button className="big-btn pink" onClick={() => { sfx.tap(); go(`p/${player.id}/rekenen/tafels`) }}>Naar de diploma's</button>
            </div>
          </>
        ) : (
          <div className="form-actions wrap">
            <button className="big-btn pink" onClick={() => { sfx.tap(); start() }}>Start de toets</button>
            <button className="big-btn grey" onClick={() => go(`p/${player.id}/rekenen/tafels`)}>Eerst oefenen</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ExamRound plays a test or a diploma and then shows what children returns
// for the result.
export function ExamRound({ player, exam, onPlayer, children }: {
  player: Player; exam: Exam; onPlayer: (p: Player) => void
  children: (r: { result: FinishResult; log: Logged[]; total: number }) => ReactNode
}) {
  const [phase, setPhase] = useState<Phase>('count')
  const [count, setCount] = useState(3)
  const [settings, setSettings] = useState<ToetsSettings | null>(null)
  const [roundId, setRoundId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [n, setN] = useState(0)
  const [answer, setAnswer] = useState('')
  const [missing, setMissing] = useState(0) // OK while a digit was missing (missesDigit); counts up
  const [flash, setFlash] = useState<null | 'good' | 'bad'>(null)
  const [shown, setShown] = useState<{ s: Sum; given: string; late: boolean } | null>(null)
  const [log, setLog] = useState<Logged[]>([])
  const [left, setLeft] = useState(1)
  const [stop, setStop] = useState(false)
  const [result, setResult] = useState<FinishResult | null>(null)

  const qStart = useRef(0)
  const busy = useRef(false)
  const pending = useRef<Promise<unknown>>(Promise.resolve())
  const finished = useRef(false)
  const answerRef = useRef('')

  const sums = settings?.sums.map(parseItem) ?? []
  const limit = settings?.limit_ms ?? exam.limit_ms
  const timed = limit > 0
  const hearts = (settings?.max_mistakes ?? exam.max_mistakes) + 1
  const mistakes = log.filter((l) => !l.correct).length
  const q = sums[n]

  useEffect(() => {
    api.startRound({ player_id: player.id, exercise: 'tafels', mode: exam.mode, settings: exam.start })
      .then((r) => {
        setSettings(r.settings as ToetsSettings)
        setRoundId(r.id)
      })
      .catch((e) => setError((e as Error).message))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'count' || !settings) return
    if (count > 0) {
      sfx.tick()
      const t = setTimeout(() => setCount(count - 1), 800)
      return () => clearTimeout(t)
    }
    sfx.go()
    const t = setTimeout(() => {
      setPhase('play')
      ask(0)
    }, 500)
    return () => clearTimeout(t)
  }, [phase, count, settings]) // eslint-disable-line react-hooks/exhaustive-deps

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    setPhase('done')
    pending.current
      .then(() => (roundId ? api.finish(roundId) : Promise.reject(new Error('geen toets'))))
      .then((res) => {
        setResult(res)
        api.player(player.id).then(onPlayer).catch(() => {})
      })
      .catch((e) => setError((e as Error).message))
  }, [roundId, player.id, onPlayer])

  function ask(i: number) {
    answerRef.current = ''
    setAnswer('')
    setMissing(0)
    setFlash(null)
    setShown(null)
    setN(i)
    setLeft(1)
    busy.current = false
    qStart.current = performance.now()
    const s = sums[i]
    if (s && player.role !== 'ouder') setPresence(player.id, `Doet: ${exam.title}`, `${s.a} × ${s.t} (som ${i + 1} van ${sums.length})`, roundId ?? 0)
  }

  function judge(given: string, timedOut: boolean) {
    if (busy.current || !q) return
    busy.current = true
    const ms = Math.round(performance.now() - qStart.current)
    const late = timed && (timedOut || ms > limit)
    const correct = !late && Number(given) === q.a * q.t
    const entry = { s: q, given, correct, ms, late }
    const nextLog = [...log, entry]
    setLog(nextLog)
    if (roundId) {
      const body = { item: q.item, given, ms }
      pending.current = pending.current.then(() => api.answer(roundId, body).catch(() => {}))
    }
    const wrong = nextLog.filter((l) => !l.correct).length
    const last = n + 1 >= sums.length
    if (correct) {
      sfx.correct()
      setFlash('good')
      setTimeout(() => (last ? finish() : ask(n + 1)), 280)
    } else {
      sfx.wrong()
      setFlash('bad')
      setShown({ s: q, given, late })
      const out = wrong >= hearts
      setTimeout(() => (out || last ? finish() : ask(n + 1)), 1800)
    }
  }

  // The clock of the current sum.
  useEffect(() => {
    if (phase !== 'play' || busy.current || !timed) return
    let raf = 0
    const tick = () => {
      if (busy.current) return
      const el = performance.now() - qStart.current
      setLeft(Math.max(0, 1 - el / limit))
      if (el >= limit) return judge(answerRef.current, true)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase, n]) // eslint-disable-line react-hooks/exhaustive-deps

  function key(k: string) {
    if (phase !== 'play' || busy.current || !q || stop) return
    if (k !== 'ok') setMissing(0)
    if (k === 'del') {
      answerRef.current = answerRef.current.slice(0, -1)
      setAnswer(answerRef.current)
      return
    }
    if (k === 'ok') {
      // Without a time limit the answer counts when the child says so.
      if (timed || answerRef.current === '') return
      if (missesDigit(answerRef.current, q)) {
        sfx.more()
        return setMissing(missing + 1)
      }
      judge(answerRef.current, false)
      return
    }
    if (answerRef.current.length >= 3) return
    const next = answerRef.current === '0' ? k : answerRef.current + k
    answerRef.current = next
    setAnswer(next)
    sfx.tap()
    if (timed && next.length >= String(q.a * q.t).length) judge(next, false)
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

  const back = () => go(exam.back)

  if (error && !result) {
    return (
      <div className="page narrow">
        <TopBar back={back} title="Oeps" />
        <div className="card empty">Er ging iets mis: {error}. Probeer het nog eens.</div>
      </div>
    )
  }
  if (phase === 'done') {
    return result ? (
      <>{children({ result, log, total: sums.length })}</>
    ) : (
      <div className="page narrow"><div className="finish-wait"><Avatar k={player.avatar} size={120} /><div>Even nakijken...</div></div></div>
    )
  }

  const secsLeft = (left * limit) / 1000
  return (
    <div className="page play toets-play">
      <TopBar
        back={() => (log.length > 0 ? setStop(true) : back())}
        title={exam.title}
        right={<div className="toets-count">{Math.min(n + 1, sums.length || exam.count)} / {sums.length || exam.count}</div>}
      />
      <div className="toets-status">
        <div className="toets-progress"><div style={{ width: `${(log.length / Math.max(1, sums.length)) * 100}%` }} /></div>
        <div className="toets-hearts" aria-label={`${hearts - mistakes} hartjes over`}>
          {Array.from({ length: hearts }, (_, i) => (
            <span key={i} className={`heart ${i < hearts - mistakes ? 'good' : 'lost'}`}>
              <svg viewBox="0 0 24 24" width="30" height="30"><path d="M12 21C5 16 2 12 2 8.5 2 5.5 4.5 3.5 7 3.5c2 0 3.5 1 5 3 1.5-2 3-3 5-3 2.5 0 5 2 5 5 0 3.5-3 7.5-10 12.5z" /></svg>
            </span>
          ))}
        </div>
      </div>
      <div className="play-area">
        {phase === 'count' ? (
          <div className="countdown" key={count}>{count > 0 ? count : 'Start!'}</div>
        ) : q ? (
          <div className="play-cols">
            <div className={`sum-card ${flash ?? ''}`}>
              {timed && (
                <>
                  <div className="q-clock">
                    <div className={`q-clock-fill ${left < 0.35 ? 'hurry' : ''}`} style={{ width: `${left * 100}%` }} />
                  </div>
                  <div className="q-secs"><Clock size={18} /> {secsLeft.toFixed(1).replace('.', ',')}</div>
                </>
              )}
              <div className="sum">
                <span>{q.a}</span>
                <span className="op">×</span>
                <span>{q.t}</span>
                <span className="op">=</span>
                <span key={missing} className={`answer ${answer ? '' : 'empty'} ${missing ? 'shake' : ''}`}>
                  {shown ? (shown.given ? <s>{shown.given}</s> : <span className="late-mark">?</span>) : <>{answer}{(!answer || missing > 0) && <span className="caret" />}</>}
                </span>
              </div>
              {missing > 0 && <MissingDigit />}
              {shown && (
                <div className="fb bad-fb">
                  <div className="fb-word">
                    {shown.late ? 'Te laat!' : 'Oei!'} <b>{shown.s.a} × {shown.s.t} = {shown.s.a * shown.s.t}</b>
                  </div>
                </div>
              )}
            </div>
            <NumPad onKey={key} disabled={!!shown} noOk={timed} />
          </div>
        ) : null}
      </div>
      {stop && (
        <Modal onClose={() => setStop(false)}>
          <h2>Wil je stoppen?</h2>
          <p>Dan is deze poging voorbij. Je kunt het later opnieuw doen.</p>
          <div className="form-actions">
            <button className="big-btn grey" onClick={back}>Stoppen</button>
            <button className="big-btn pink" onClick={() => setStop(false)}>Verder</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function ToetsResult({ player, toets, result, log, total, again, intro, back }: {
  player: Player; toets: ToetsInfo; result: FinishResult; log: Logged[]; total: number; again: () => void; intro: () => void; back: () => void
}) {
  const r = result.round
  const passed = !!r.passed
  const [open, setOpen] = useState(false)
  useEffect(() => {
    sfx.end()
    if (passed) {
      const t1 = setTimeout(() => { sfx.fanfare(); confetti(260) }, 500)
      const t2 = setTimeout(() => confetti(200), 1800)
      return () => { clearTimeout(t1); clearTimeout(t2) }
    }
  }, [passed])
  const hasPrize = toets.prize.title || toets.prize.has_image
  const today = new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })

  if (passed) {
    return (
      <div className="page narrow result">
        <TopBar back={back} title="Gehaald!" />
        <div className="diploma pop-in">
          <div className="dip-ribbon">Tafeldiploma</div>
          <Avatar k={player.avatar} size={120} />
          <div className="dip-title">{toets.title.replace('Tafeltoets', 'Tafels')}</div>
          <div className="dip-name">{player.name}</div>
          <div className="dip-text">heeft alle {total} sommen {r.mistakes > 0 ? `op ${r.mistakes} na ` : ''}goed gemaakt, gemiddeld in {secs(r.avg_ms)} per som.</div>
          <div className="dip-stars">{[0, 1, 2].map((i) => <StarIcon key={i} size={54} />)}{r.stars >= 4 && <SuperStar size={76} className="pop-in" />}</div>
          {r.stars >= 4 && <div className="dip-super">Met de <b>superster</b>: alles goed én supersnel!</div>}
          <div className="dip-date">{today}</div>
        </div>
        {hasPrize && (
          <div className="card prize-reveal">
            {!open ? (
              <button className="gift-btn" onClick={() => { setOpen(true); sfx.fanfare(); confetti(240) }}>
                <span className="gift-wiggle"><Gift size={140} /></span>
                <span className="gift-label">Maak je cadeau open!</span>
              </button>
            ) : (
              <div className="prize-open pop-in">
                <div className="reveal-rays" />
                <div className="po-title">Je hebt gewonnen:</div>
                {toets.prize.has_image && <img className="po-img" src={api.prizeUrl(toets.key, toets.prize.updated)} alt={toets.prize.title} />}
                {toets.prize.title && <div className="po-name">{toets.prize.title}</div>}
                <div className="muted">Laat dit aan papa of mama zien!</div>
              </div>
            )}
          </div>
        )}
        <div className="form-actions wrap">
          <button className="big-btn purple" onClick={back}>Terug</button>
        </div>
      </div>
    )
  }

  return <ExamFailed player={player} result={result} log={log} total={total} again={again} intro={intro} back={back} />
}

// ExamFailed is the result page of a test or diploma that was not passed.
// With closed the player first has to practise: the text says so, and
// "Nog een keer!" makes room for the practise button.
export function ExamFailed({ player, result, log, total, again, intro, back, practise, closed }: {
  player: Player; result: FinishResult; log: Logged[]; total: number; again: () => void; intro: () => void; back: () => void
  practise?: { label: string; go: () => void }
  closed?: { title: string; text: string }
}) {
  const r = result.round
  const wrong = log.filter((l) => !l.correct)
  const stopped = log.length < total
  return (
    <div className="page narrow result">
      <TopBar back={back} title="Nog niet gehaald" />
      <div className="card result-card">
        <div className="result-top">
          <Avatar k={player.avatar} size={110} />
          <div>
            <h1 className="result-title">{r.correct >= total * 0.8 ? 'Bijna!' : 'Goed geprobeerd!'}</h1>
            <div className="result-sub">
              Je had <b>{r.correct}</b> van de {total} sommen goed{stopped ? ' voordat je hartjes op waren' : ''}.
            </div>
          </div>
        </div>
        <div className="result-stars">
          {[0, 1, 2].map((i) => <span key={i} className={`rs ${i < r.stars ? 'on' : ''}`}><StarIcon size={64} filled={i < r.stars} /></span>)}
        </div>
        <div className="result-stats">
          <span className="stat good">✓ {r.correct} goed</span>
          <span className="stat bad">✗ {r.mistakes} {r.mistakes === 1 ? 'fout' : 'fouten'}</span>
          {r.avg_ms > 0 && <span className="stat"><Clock size={20} /> {secs(r.avg_ms)} per som</span>}
        </div>
        {wrong.length > 0 && (
          <div className="result-wrong">
            <div className="rw-title">Deze moet je nog beter kennen:</div>
            <div className="rw-list">
              {wrong.map((l, i) => (
                <span key={i} className="rw-chip">{l.s.a} × {l.s.t} = <b>{l.s.a * l.s.t}</b>{l.late ? ' (te laat)' : ''}</span>
              ))}
            </div>
          </div>
        )}
        {closed && (
          <div className="lock-box">
            <Rainbow size={44} />
            <div>
              <b>{closed.title}</b>
              <div>{closed.text}</div>
            </div>
          </div>
        )}
        <div className="form-actions wrap">
          {!closed && <button className="big-btn pink" onClick={again}>Nog een keer!</button>}
          <button className={`big-btn ${closed ? 'pink' : 'purple'}`} onClick={practise ? practise.go : back}>{practise ? practise.label : 'Eerst oefenen'}</button>
          <button className="big-btn grey" onClick={intro}>Uitleg</button>
        </div>
      </div>
    </div>
  )
}
