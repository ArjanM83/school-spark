// Heksenbos: choose a story, and play it. A story is a round of mode
// "heks": five chapters, and after every piece of the story a few sums of
// the chosen tables. A story opens when the one before it was played to
// the end (a parent may play them all).
import { useEffect, useState } from 'react'
import { Loading, StarCount, StarIcon, TopBar } from '../../../components/common'
import { Lock } from '../../../components/Icons'
import { api, type Player, type Progress } from '../../../lib/api'
import { go } from '../../../lib/router'
import { sfx } from '../../../lib/sound'
import { TafelsPlay } from '../Play'
import { tablesOf } from '../Setup'
import { Scene } from './Scenes'
import { Night } from './Story'
import { STORIES, heksRoute, storyByKey, storyOpen, storySums } from './stories'

export function HeksPage({ player, storyKey, onPlayer }: { player: Player; storyKey?: string; onPlayer: (p: Player) => void }) {
  const [progress, setProgress] = useState<Progress | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    setProgress(null)
    api.progress(player.id, 'tafels').then(setProgress).catch(() => setFailed(true))
  }, [player.id, storyKey])

  const story = storyByKey(storyKey)
  if (!progress && !failed) return <><Night /><Loading /></>
  if (story) {
    const i = STORIES.indexOf(story)
    if (storyOpen(player, progress, i)) {
      const next = STORIES[i + 1]
      return (
        <TafelsPlay key={story.key} player={player} mode="heks" story={story} onPlayer={onPlayer}
          nextStory={next ? { title: next.title, start: () => go(heksRoute(player.id, next.key)) } : undefined} />
      )
    }
  }

  const tables = tablesOf(player)
  const done = STORIES.filter((s) => progress?.stories?.[s.key]).length
  return (
    <div className="page hx-page">
      <Night />
      <TopBar back={() => go(`p/${player.id}/rekenen/tafels`)} title="Het Heksenbos" right={<StarCount n={player.stars} />} />
      <section className="hx-intro">
        <div className="hx-intro-art"><Scene k="bezem" /></div>
        <div className="hx-intro-text">
          <h1>Durf jij het Heksenbos in?</h1>
          <p>Kies een verhaal. Na elk stukje verhaal maak je een paar sommen. Jouw sommen zijn sterker dan de spreuken van heks Grimmelda!</p>
          <p className="hx-intro-meta">
            Je oefent {tables.length === 1 ? 'de tafel' : 'de tafels'} van {tables.join(', ')}. {done > 0 ? `Je hebt ${done} van de ${STORIES.length} verhalen uit.` : ''}
          </p>
        </div>
      </section>
      <div className="hx-grid">
        {STORIES.map((s, i) => {
          const stand = progress?.stories?.[s.key]
          const open = storyOpen(player, progress, i)
          return (
            <button key={s.key} className={`hx-card pop-in ${open ? '' : 'locked'} ${stand ? 'done' : ''}`} style={{ animationDelay: `${i * 0.07}s` }}
              disabled={!open} onClick={() => { sfx.tap(); go(heksRoute(player.id, s.key)) }}>
              <div className="hx-card-art">
                <Scene k={s.chapters[0].scene} />
                {!open && <span className="hx-card-lock"><Lock size={58} /></span>}
                <span className="hx-card-num">{i + 1}</span>
              </div>
              <div className="hx-card-title">{s.title}</div>
              <div className="hx-card-text">{open ? s.teaser : `Speel eerst "${STORIES[i - 1].title}" uit. Dan gaat dit verhaal open.`}</div>
              <div className="hx-card-foot">
                {stand ? (
                  <span className="hx-card-stars">
                    {[0, 1, 2].map((k) => <StarIcon key={k} size={30} filled={k < stand.best_stars} />)}
                    <span>{stand.best_stars === 3 ? 'Uitgespeeld!' : 'Uitgespeeld. Lukt het ook met 3 sterren?'}</span>
                  </span>
                ) : open ? (
                  <span className="go-chip">Start · {storySums(s)} sommen</span>
                ) : null}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
