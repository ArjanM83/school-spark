// Keersommen: one round of a game, and the result at the end.
//
//   reis   Regenboogreis: 15 right answers to reach the castle; a wrong sum
//          comes back a little later (once).
//   jacht  Sterrenjacht: one minute, as many as possible.
//   lastig Lastige sommen: 10 sums of the chosen tables that are not yet
//          fast and sure, worst first (lastigRound in questions.ts).
//   heks, elf, eenhoorn   a story of one of the story worlds, in chapters;
//          every chapter is a page of the story and then a few sums. A
//          wrong sum comes back as in reis.
import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Avatar, CatalogContext, DotGroups, MissingDigit, Modal, NumPad, StarIcon, SuperStar, TopBar, useUnicorn, useWaiting } from '../../components/common'
import { Unicorn } from '../../components/Unicorn'
import { Clock, Rainbow } from '../../components/Icons'
import { api, points, secs, type FinishResult, type Player, type Progress } from '../../lib/api'
import { setPresence } from '../../lib/presence'
import { confetti } from '../../lib/confetti'
import { go } from '../../lib/router'
import { sfx } from '../../lib/sound'
import { comfort, lastigRound, makePicker, missesDigit, praise, type Sum } from './questions'
import { tablesOf } from './Setup'
import { diplomaRoute, hasDiploma } from './Diploma'
import { ChapterBar, Night, StoryPage } from './heks/Story'
import { storyRoute, storySums, worldOf, type Story } from './heks/stories'

const MODE_TITLES: Record<string, string> = { reis: 'Regenboogreis', jacht: 'Sterrenjacht', lastig: 'Lastige sommen', heks: 'Heksenbos', elf: 'Elfendorp', eenhoorn: 'Eenhoornvallei' }
const REIS_GOAL = 15
const JACHT_MS = 60_000

type Feedback = null | { good: true; points: number; word: string } | { good: false; expected: number; word: string }
export type Logged = { s: Sum; given: string; correct: boolean }
// The story after this one, for the button on the result page.
type NextStory = { title: string; start: () => void }
// table: a round with the sums of this table only, to practise for its diploma.
type PlayProps = { player: Player; mode: string; onPlayer: (p: Player) => void; story?: Story; nextStory?: NextStory; table?: number }

export function TafelsPlay({ player, mode, onPlayer, story, nextStory, table }: PlayProps) {
  // A round starts with the progress of that moment. "Nog een keer" asks
  // for it again and keeps the result in view until it is there.
  const [run, setRun] = useState(0)
  const [round, setRound] = useState<{ run: number; progress: Progress } | null>(null)
  useEffect(() => {
    api.progress(player.id, 'tafels').catch((): Progress =>
      ({ player, exercise: 'tafels', cells: [], tricky: [], answers: 0, correct: 0, days: [], best: {}, recent_rounds: [], levels: {}, toetsen: {}, diplomas: {}, stories: {} }),
    ).then((progress) => setRound({ run, progress }))
  }, [player.id, run]) // eslint-disable-line react-hooks/exhaustive-deps
  useWaiting(!round)
  if (!round) return null
  return <Round key={round.run} player={player} mode={mode} story={story} nextStory={nextStory} table={table} progress={round.progress} onPlayer={onPlayer} again={() => setRun(run + 1)} />
}

function Round({ player, mode, progress, onPlayer, again, story, nextStory, table }: PlayProps & { progress: Progress; again: () => void }) {
  const tables = table ? [table] : tablesOf(player, progress)
  // Practice for a diploma ends at that diploma: the first one of the table the player does not have yet.
  const diploma = table ? { table, mode: hasDiploma(progress, 'diploma', table) ? 'sneldiploma' : 'diploma' } : undefined
  // A story: the number of right answers at which each chapter ends.
  const bounds = useMemo(() => {
    let n = 0
    return (story?.chapters ?? []).map((c) => (n += c.sums))
  }, [story])
  const goal = story ? storySums(story) : REIS_GOAL
  // The world of the story gives the page its look and its sounds.
  const world = story ? worldOf(mode) : undefined
  const theme = world?.theme ?? ''
  const hx = story ? `hx-page ${theme}` : ''
  const picker = useMemo(() => makePicker(tables, progress.cells), []) // eslint-disable-line react-hooks/exhaustive-deps
  const lastigList = useMemo(() => lastigRound(tables, progress.cells), []) // eslint-disable-line react-hooks/exhaustive-deps

  const [phase, setPhase] = useState<'count' | 'story' | 'play' | 'done'>(story ? 'story' : 'count')
  const [chapter, setChapter] = useState(0)
  const [epilogue, setEpilogue] = useState(!!story) // the ending comes before the result
  const [count, setCount] = useState(3)
  const [roundId, setRoundId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState<Sum | null>(null)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [missing, setMissing] = useState(0) // OK while a digit was missing (missesDigit); counts up
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [right, setRight] = useState(0)
  const [asked, setAsked] = useState(0)
  const [log, setLog] = useState<Logged[]>([])
  const [banner, setBanner] = useState<string | null>(null)
  const [burst, setBurst] = useState(0)
  const [left, setLeft] = useState(JACHT_MS)
  const [stop, setStop] = useState(false)
  const [result, setResult] = useState<FinishResult | null>(null)

  const qStart = useRef(0)
  const roundRef = useRef(0)
  const endAt = useRef(0)
  const pending = useRef<Promise<unknown>>(Promise.resolve())
  const requeue = useRef<{ s: Sum; due: number }[]>([])
  const wrongOnce = useRef(new Set<string>())
  const finished = useRef(false)
  const pageAt = useRef(Date.now())

  // Start the round on the server and count down.
  useEffect(() => {
    api.startRound({ player_id: player.id, exercise: 'tafels', mode, settings: story ? { tables, story: story.key } : { tables } })
      .then((r) => {
        roundRef.current = r.id
        setRoundId(r.id)
      })
      .catch((e) => setError((e as Error).message))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'count') return
    if (count > 0) {
      sfx.tick()
      const t = setTimeout(() => setCount(count - 1), 700)
      return () => clearTimeout(t)
    }
    sfx.go()
    const t = setTimeout(() => {
      setPhase('play')
      endAt.current = Date.now() + JACHT_MS
      nextQuestion(0)
    }, 500)
    return () => clearTimeout(t)
  }, [phase, count]) // eslint-disable-line react-hooks/exhaustive-deps

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    pageAt.current = Date.now()
    setPhase('done')
    sfx.end()
    pending.current
      .then(() => (roundId ? api.finish(roundId) : Promise.reject(new Error('geen ronde'))))
      .then((res) => {
        setResult(res)
        api.player(player.id).then(onPlayer).catch(() => {})
      })
      .catch((e) => setError((e as Error).message))
  }, [roundId, player.id, onPlayer])

  // Sterrenjacht timer.
  useEffect(() => {
    if (mode !== 'jacht' || phase !== 'play') return
    const iv = setInterval(() => {
      const l = Math.max(0, endAt.current - Date.now())
      setLeft(l)
      if (l === 0) {
        clearInterval(iv)
        finish()
      }
    }, 100)
    return () => clearInterval(iv)
  }, [mode, phase, finish])

  function nextQuestion(n: number) {
    let s: Sum
    if (mode === 'lastig') {
      if (n >= lastigList.length) return finish()
      s = lastigList[n]
    } else {
      const due = requeue.current.findIndex((r) => r.due <= n)
      if (due >= 0) {
        s = requeue.current[due].s
        requeue.current.splice(due, 1)
      } else {
        s = picker()
      }
    }
    setQ(s)
    setAnswer('')
    setMissing(0)
    setFeedback(null)
    qStart.current = Date.now()
    if (player.role !== 'ouder') setPresence(player.id, `Speelt ${MODE_TITLES[mode] ?? mode}`, `${s.a} × ${s.t}`, roundRef.current)
  }

  // A story: a page of it is shown before the sums of a chapter.
  function showPage(n: number) {
    setChapter(n)
    setPhase('story')
    setQ(null)
    setFeedback(null)
    pageAt.current = Date.now()
    world?.page()
    if (player.role !== 'ouder' && story) setPresence(player.id, `Speelt ${world?.name ?? 'een verhaal'}`, `Leest "${story.title}", hoofdstuk ${n + 1}`, roundRef.current)
  }
  useEffect(() => {
    if (story) showPage(0)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Leave a page of the story: on to the sums, or (after the ending) to the result.
  function turnPage() {
    if (Date.now() - pageAt.current < 700) return // a late Enter of the last sum
    sfx.tap()
    if (phase === 'done') return setEpilogue(false)
    if (phase !== 'story' || !roundId) return
    setPhase('play')
    nextQuestion(asked)
  }

  function submit() {
    if (!q || feedback || phase !== 'play' || answer === '') return
    if (missesDigit(answer, q)) {
      sfx.more()
      return setMissing(missing + 1)
    }
    const ms = Date.now() - qStart.current
    const correct = Number(answer) === q.a * q.t
    const newStreak = correct ? streak + 1 : 0
    const p = points(correct, ms, newStreak)
    const n = asked + 1
    setAsked(n)
    setStreak(newStreak)
    setScore(score + p)
    setLog([...log, { s: q, given: answer, correct }])
    if (roundId) {
      const body = { item: q.item, given: answer, ms }
      pending.current = pending.current.then(() => api.answer(roundId, body).catch(() => {}))
    }
    if (correct) {
      const r = right + 1
      setRight(r)
      setFeedback({ good: true, points: p, word: praise() })
      setBurst(burst + 1)
      if ([3, 5, 10, 15, 20, 25, 30].includes(newStreak)) {
        sfx.streak()
        setBanner(`${newStreak} op een rij!`)
        setTimeout(() => setBanner(null), 1400)
      } else sfx.correct()
      const done = ((mode === 'reis' || !!story) && r >= goal) || (mode === 'lastig' && n >= lastigList.length)
      const turn = !!story && !done && r >= bounds[chapter] // the chapter is finished
      if (story && (done || turn)) setTimeout(() => sfx.magic(), 350)
      setTimeout(() => (done ? finish() : turn ? showPage(chapter + 1) : nextQuestion(n)), done ? (story ? 1300 : 700) : turn ? 1300 : 800)
    } else {
      sfx.wrong()
      if (world?.wrong) setTimeout(world.wrong, 450)
      setFeedback({ good: false, expected: q.a * q.t, word: comfort() })
      if ((mode === 'reis' || !!story) && !wrongOnce.current.has(q.item)) {
        wrongOnce.current.add(q.item)
        requeue.current.push({ s: q, due: n + 3 })
      }
      if (mode === 'jacht') setTimeout(() => nextQuestion(n), 1700)
    }
  }

  function proceed() {
    if (!feedback || feedback.good || mode === 'jacht') return
    if (mode === 'lastig' && asked >= lastigList.length) return finish()
    nextQuestion(asked)
  }

  function key(k: string) {
    if (phase !== 'play') return
    if (feedback && !feedback.good) {
      if (k === 'ok') proceed()
      return
    }
    if (feedback) return
    if (k === 'ok') return submit()
    setMissing(0)
    sfx.tap()
    if (k === 'del') setAnswer(answer.slice(0, -1))
    else if (answer.length < 3) setAnswer(answer === '0' ? k : answer + k)
  }

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (stop) return
      if (story && (phase === 'story' || (phase === 'done' && epilogue))) {
        if (e.key === 'Enter') turnPage()
        return
      }
      if (/^[0-9]$/.test(e.key)) key(e.key)
      else if (e.key === 'Backspace') key('del')
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        key('ok')
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  const back = () => go(story ? storyRoute(player.id, mode) : `p/${player.id}/rekenen/tafels`)

  if (error && !result) {
    return (
      <div className={`page narrow ${hx}`}>
        {story && <Night theme={theme} />}
        <TopBar back={back} title="Oeps" />
        <div className="card empty">Er ging iets mis: {error}. Probeer het nog eens.</div>
      </div>
    )
  }

  if (phase === 'done' && story && epilogue) {
    return (
      <div className={`page ${hx}`}>
        <Night theme={theme} />
        <TopBar title={story.title} />
        <StoryPage player={player} story={story} chapter={story.chapters.length} onNext={turnPage} />
      </div>
    )
  }

  if (phase === 'done') {
    return result ? (
      <Result player={player} mode={mode} result={result} log={log} again={again} back={back} onPlayer={onPlayer} story={story} nextStory={nextStory} diploma={diploma} />
    ) : (
      <div className={`page narrow ${hx}`}>{story && <Night theme={theme} />}<div className="finish-wait"><Avatar k={player.avatar} size={120} /><div>Even tellen...</div></div></div>
    )
  }

  const modeTitle = story ? story.title : `${MODE_TITLES[mode] ?? mode}${table ? `: tafel van ${table}` : ''}`
  if (phase === 'story' && story) {
    return (
      <div className={`page ${hx}`}>
        <Night theme={theme} />
        <TopBar back={() => (asked > 0 ? setStop(true) : back())} title={modeTitle}
          right={<div className="score-box"><StarIcon size={26} /><span className="score-num">{score}</span></div>} />
        <StoryPage player={player} story={story} chapter={chapter} onNext={turnPage} />
        {stop && <StopModal back={back} resume={() => setStop(false)} />}
      </div>
    )
  }

  return (
    <div className={`page play mode-${mode} ${hx}`}>
      {story && <Night theme={theme} />}
      <TopBar
        back={() => (asked > 0 ? setStop(true) : back())}
        title={modeTitle}
        right={
          <div className="score-box">
            <StarIcon size={26} />
            <span key={score} className="score-num pulse">{score}</span>
          </div>
        }
      />

      {mode === 'reis' && <RainbowPath player={player} done={right} goal={REIS_GOAL} />}
      {mode === 'jacht' && <TimerBar left={left} total={JACHT_MS} caught={right} />}
      {mode === 'lastig' && <Hearts log={log} total={lastigList.length} />}
      {story && <ChapterBar story={story} chapter={chapter} done={right - (chapter > 0 ? bounds[chapter - 1] : 0)} />}

      <div className="play-area">
        {phase === 'count' ? (
          <div className="countdown" key={count}>{count > 0 ? count : 'Start!'}</div>
        ) : q ? (
          <div className="play-cols">
            <div className={`sum-card ${feedback ? (feedback.good ? 'good' : 'bad') : ''}`}>
              {streak >= 3 && <div className="streak-chip">{streak} op een rij!</div>}
              <div className="sum">
                <span>{q.a}</span>
                <span className="op">×</span>
                <span>{q.t}</span>
                <span className="op">=</span>
                <span key={missing} className={`answer ${answer ? '' : 'empty'} ${missing ? 'shake' : ''}`}>
                  {feedback && !feedback.good ? <s>{answer}</s> : <>{answer}{(!answer || missing > 0) && <span className="caret" />}</>}
                </span>
              </div>
              {missing > 0 && <MissingDigit />}
              {feedback?.good && (
                <div className="fb good-fb">
                  <span className="fb-word">{feedback.word}</span>
                  <span className="fb-points">+{feedback.points}</span>
                </div>
              )}
              {feedback && !feedback.good && (
                <div className="fb bad-fb">
                  <div className="fb-word">{feedback.word} <b>{q.a} × {q.t} = {feedback.expected}</b></div>
                  {mode !== 'jacht' && (
                    <>
                      <div className="dots-caption">{q.a} {q.a === 1 ? 'groepje' : 'groepjes'} van {q.t}</div>
                      <DotGroups a={q.a} t={q.t} />
                      <button className="big-btn purple" onClick={proceed}>Verder</button>
                    </>
                  )}
                </div>
              )}
              {feedback?.good && <Burst key={burst} />}
            </div>
            <NumPad onKey={key} disabled={!!feedback && feedback.good} />
          </div>
        ) : null}
        {banner && <div className="streak-banner">{banner}</div>}
      </div>

      {stop && <StopModal back={back} resume={() => setStop(false)} />}
    </div>
  )
}

export function StopModal({ back, resume }: { back: () => void; resume: () => void }) {
  return (
    <Modal onClose={resume}>
      <h2>Wil je stoppen?</h2>
      <p>Je sommen tellen mee voor de tafelkaart, maar sterren krijg je alleen als je het spel afmaakt.</p>
      <div className="form-actions">
        <button className="big-btn grey" onClick={back}>Stoppen</button>
        <button className="big-btn pink" onClick={resume}>Verder spelen</button>
      </div>
    </Modal>
  )
}

function Burst() {
  return (
    <div className="burst" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} style={{ ['--a' as string]: `${i * 30 + Math.random() * 20}deg`, ['--d' as string]: `${70 + Math.random() * 60}px` }}>
          {i % 3 === 0 ? '★' : '✦'}
        </span>
      ))}
    </div>
  )
}

function RainbowPath({ player, done, goal }: { player: Player; done: number; goal: number }) {
  const pct = Math.min(1, done / goal)
  return (
    <div className="rainbow-path">
      <div className="rp-track">
        <div className="rp-fill" style={{ width: `${pct * 100}%` }} />
        {Array.from({ length: goal }, (_, i) => (
          <span key={i} className={`rp-step ${i < done ? 'on' : ''}`} style={{ left: `${((i + 1) / goal) * 100}%` }} />
        ))}
      </div>
      <div className="rp-runner" style={{ left: `${pct * 100}%` }}>
        <Avatar k={player.avatar} size={74} />
      </div>
      <div className="rp-castle">
        <svg viewBox="0 0 64 64" width="64" height="64">
          <path d="M8 60V26h8v-8h6v8h6V14h8v14h6v-10h6v8h8v34z" fill="#c9b6ff" stroke="#9b6bff" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M26 60V46a6 6 0 0 1 12 0v14z" fill="#9b6bff" />
          <path d="M32 14V2l9 4-9 4" fill="#ff6fae" stroke="#ff6fae" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="18" cy="38" r="3" fill="#fff" /><circle cx="46" cy="38" r="3" fill="#fff" />
        </svg>
      </div>
      <div className="rp-count">{done} / {goal}</div>
    </div>
  )
}

function TimerBar({ left, total, caught }: { left: number; total: number; caught: number }) {
  const pct = left / total
  const secs = Math.ceil(left / 1000)
  return (
    <div className="timer">
      <div className="timer-track">
        <div className={`timer-fill ${secs <= 10 ? 'hurry' : ''}`} style={{ width: `${pct * 100}%` }} />
      </div>
      <div className="timer-info">
        <span className={`timer-secs ${secs <= 10 ? 'hurry' : ''}`}><Clock size={26} /> {secs}</span>
        <span className="caught"><StarIcon size={26} /> {caught} gevangen</span>
      </div>
    </div>
  )
}

function Hearts({ log, total }: { log: Logged[]; total: number }) {
  return (
    <div className="hearts">
      {Array.from({ length: total }, (_, i) => {
        const l = log[i]
        return (
          <span key={i} className={`heart ${l ? (l.correct ? 'good' : 'bad') : ''}`}>
            <svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 21C5 16 2 12 2 8.5 2 5.5 4.5 3.5 7 3.5c2 0 3.5 1 5 3 1.5-2 3-3 5-3 2.5 0 5 2 5 5 0 3.5-3 7.5-10 12.5z" /></svg>
          </span>
        )
      })}
    </div>
  )
}

// maze: the result of a Doolhof (its title, the animals that were found and
// the button to the next maze), which has no record.
export function Result({ player, mode, result, log, again, back, onPlayer, story, nextStory, diploma, maze }: {
  player: Player; mode: string; result: FinishResult; log: Logged[]; again: () => void; back: () => void; onPlayer: (p: Player) => void
  story?: Story; nextStory?: NextStory; diploma?: { table: number; mode: string }; maze?: { title: string; head: ReactNode; next: (go: () => void) => ReactNode }
}) {
  const r = result.round
  // Three stars are the full score. A perfect round has a fourth one, the
  // superster: it comes in after the three, as an extra.
  const stars = Math.min(r.stars, 3)
  const perfect = r.stars >= 4
  const [shown, setShown] = useState(0)
  const [superOn, setSuperOn] = useState(false)
  const [count, setCount] = useState(0)
  const [reveal, setReveal] = useState<string[]>([])
  const nextU = useUnicorn(result.next_unicorn?.key)
  const theme = story ? worldOf(mode)?.theme ?? '' : ''

  // A new unicorn is shown once, whatever the player taps first.
  const told = useRef(result.new_unicorns.length === 0)
  function tell() {
    if (told.current) return
    told.current = true
    setReveal(result.new_unicorns)
    sfx.fanfare()
    confetti(220)
  }
  // The button to the next maze is there at once, before the stars.
  const onward = () => (told.current ? again() : tell())

  useEffect(() => {
    const timers: number[] = []
    for (let i = 0; i < stars; i++) {
      timers.push(window.setTimeout(() => {
        setShown(i + 1)
        sfx.star(i)
      }, 600 + i * 550))
    }
    if (perfect) {
      timers.push(window.setTimeout(() => {
        setSuperOn(true)
        sfx.superstar()
        confetti(260)
      }, 600 + stars * 550 + 350))
    }
    const t0 = Date.now()
    const iv = window.setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / 1200)
      setCount(Math.round(r.score * (1 - Math.pow(1 - k, 3))))
      if (k >= 1) clearInterval(iv)
    }, 30)
    const after = 700 + stars * 550 + (perfect ? 1300 : 0)
    if (!perfect && (stars >= 2 || (!maze && result.record))) timers.push(window.setTimeout(() => confetti(stars === 3 ? 200 : 110), after))
    if (result.new_unicorns.length > 0) timers.push(window.setTimeout(tell, after + 900))
    return () => {
      timers.forEach(clearTimeout)
      clearInterval(iv)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && reveal.length === 0) (nextStory ? nextStory.start : maze ? onward : again)()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [reveal, again, nextStory])

  const title = perfect ? 'Perfect!' : stars === 3 ? 'Fantastisch!' : stars === 2 ? 'Goed gedaan!' : stars === 1 ? 'Goed geoefend!' : 'Probeer het nog eens!'
  const wrong = log.filter((l) => !l.correct)
  const uniqueWrong = [...new Map(wrong.map((l) => [l.s.item, l.s])).values()]
  const mins = Math.floor(r.duration_ms / 60000)
  const sec = Math.round((r.duration_ms % 60000) / 1000)
  const need = result.next_unicorn ? result.next_unicorn.need - result.total_stars : 0
  const catalog = useContext(CatalogContext)
  const prevNeed = Math.max(0, ...catalog.filter((u) => u.need <= result.total_stars).map((u) => u.need))

  return (
    <div className={`page narrow result ${story ? `hx-page ${theme}` : ''}`}>
      {story && <Night theme={theme} />}
      <TopBar back={back} title={maze ? maze.title : story ? `${story.title}: uit!` : 'Klaar!'} />
      <div className="card result-card">
        {maze && <>{maze.head}{maze.next(onward)}</>}
        <div className="result-top">
          <Avatar k={player.avatar} size={120} />
          <div>
            <h1 className="result-title">{title}</h1>
            <div className="result-sub">{player.name}, je hebt {r.correct} {r.correct === 1 ? 'som' : 'sommen'} goed!</div>
          </div>
        </div>
        <div className={`result-stars ${perfect ? 'perfect' : ''}`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`rs ${i < shown ? 'on' : ''}`}><StarIcon size={78} filled={i < shown} /></span>
          ))}
          {perfect && <span className={`rs-super ${superOn ? 'on' : ''}`}><SuperStar size={144} /></span>}
        </div>
        {perfect && <div className={`super-line ${superOn ? 'on' : ''}`}>Je hebt de <b>superster</b>! Alles goed én supersnel.</div>}
        <div className="result-score">
          <span className="rs-label">Punten</span>
          <span className="rs-num">{count}</span>
          {!maze && result.record && <span className="record-ribbon">{result.prev_best > 0 ? 'Nieuw record!' : 'Je eerste score!'}</span>}
          {!maze && !result.record && result.prev_best > 0 && <span className="rs-best">Record: {result.prev_best}</span>}
        </div>
        <div className="result-stats">
          <span className="stat good">✓ {r.correct} goed</span>
          <span className="stat bad">✗ {r.mistakes} {r.mistakes === 1 ? 'foutje' : 'foutjes'}</span>
          <span className="stat"><Rainbow size={26} /> {r.best_streak} op een rij</span>
          {r.avg_ms > 0 && <span className="stat"><Clock size={20} /> {secs(r.avg_ms)} per som</span>}
          {mode !== 'jacht' && <span className="stat">{mins > 0 ? `${mins} min ` : ''}{sec} sec in totaal</span>}
        </div>
        {uniqueWrong.length > 0 && (
          <div className="result-wrong">
            <div className="rw-title">Deze sommen oefenen we nog een keer:</div>
            <div className="rw-list">
              {uniqueWrong.map((s) => (
                <span key={s.item} className="rw-chip">{s.a} × {s.t} = <b>{s.a * s.t}</b></span>
              ))}
            </div>
          </div>
        )}
        {result.next_unicorn && nextU && (
          <div className="next-unicorn">
            <Unicorn u={nextU} size={64} locked />
            <div className="nu-text">
              <div>Nog <b>{need}</b> {need === 1 ? 'ster' : 'sterren'} tot een nieuwe eenhoorn!</div>
              <div className="nu-bar"><div style={{ width: `${Math.min(100, ((result.total_stars - prevNeed) / Math.max(1, result.next_unicorn.need - prevNeed)) * 100)}%` }} /></div>
            </div>
          </div>
        )}
        <div className="form-actions wrap">
          {maze ? (
            <>
              <button className="big-btn pink" onClick={onward}>Volgend doolhof</button>
              <button className="big-btn purple" onClick={back}>Mijn dieren</button>
              <button className="big-btn grey" onClick={() => go(`p/${player.id}/rekenen/tafels`)}>Ander spel</button>
            </>
          ) : story ? (
            <>
              {nextStory && <button className="big-btn pink" onClick={nextStory.start}>Volgend verhaal: {nextStory.title}</button>}
              <button className={`big-btn ${nextStory ? 'purple' : 'pink'}`} onClick={again}>Nog een keer!</button>
              <button className="big-btn purple" onClick={back}>Alle verhalen</button>
              <button className="big-btn grey" onClick={() => go(`p/${player.id}/rekenen/tafels`)}>Ander spel</button>
            </>
          ) : diploma ? (
            <>
              <button className="big-btn pink" onClick={() => go(diplomaRoute(player.id, diploma.table, diploma.mode))}>Naar het {diploma.mode === 'sneldiploma' ? 'sneldiploma' : 'tafeldiploma'}</button>
              <button className="big-btn purple" onClick={again}>Nog een keer!</button>
              <button className="big-btn grey" onClick={back}>Ander spel</button>
            </>
          ) : (
            <>
              <button className="big-btn pink" onClick={again}>Nog een keer!</button>
              <button className="big-btn purple" onClick={back}>Ander spel</button>
              <button className="big-btn grey" onClick={() => go(`p/${player.id}/rekenen/tafels/kaart`)}>Tafelkaart</button>
            </>
          )}
        </div>
      </div>
      {reveal.length > 0 && (
        <NewUnicorn
          k={reveal[0]}
          onClose={() => setReveal(reveal.slice(1))}
          onChoose={async () => {
            try {
              const p = await api.updatePlayer(player.id, { name: player.name, groep: player.groep, avatar: reveal[0] })
              onPlayer(p)
            } catch { /* keep the old one */ }
            setReveal(reveal.slice(1))
          }}
        />
      )}
    </div>
  )
}

function NewUnicorn({ k, onClose, onChoose }: { k: string; onClose: () => void; onChoose: () => void }) {
  const u = useUnicorn(k)
  return (
    <Modal onClose={onClose}>
      <div className="reveal">
        <div className="reveal-rays" />
        <div className="reveal-title">Je hebt een nieuwe eenhoorn!</div>
        <Unicorn u={u} size={200} className="reveal-unicorn" />
        <div className="reveal-name">{u?.name}</div>
        <div className="form-actions wrap">
          <button className="big-btn pink" onClick={onChoose}>Dit is nu mijn eenhoorn</button>
          <button className="big-btn grey" onClick={onClose}>Mooi!</button>
        </div>
      </div>
    </Modal>
  )
}
