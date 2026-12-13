// A story world (the Heksenbos, the Elfendorp, the Eenhoornvallei): choose
// a story, and play it. A story is a round of the mode of its world: five
// chapters, and after every piece of the story a few sums of the chosen
// tables. A story opens when the one before it was played to the end (a
// parent may play them all).
import { useEffect, useState } from 'react'
import { Loading, StarCount, StarIcon, SuperStar, TopBar } from '../../../components/common'
import { Lock } from '../../../components/Icons'
import { api, type Player, type Progress } from '../../../lib/api'
import { go } from '../../../lib/router'
import { sfx } from '../../../lib/sound'
import { TafelsPlay } from '../Play'
import { tablesOf } from '../Setup'
import { Scene } from './Scenes'
import { Night } from './Story'
import { storiesDone, storyOpen, storyRoute, storySums, type World } from './stories'

export function StoryWorldPage({ player, world, storyKey, onPlayer }: { player: Player; world: World; storyKey?: string; onPlayer: (p: Player) => void }) {
  const [progress, setProgress] = useState<Progress | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    setProgress(null)
    api.progress(player.id, 'tafels').then(setProgress).catch(() => setFailed(true))
  }, [player.id, storyKey])

  const stories = world.stories
  const story = stories.find((s) => s.key === storyKey)
  if (!progress && !failed) return <><Night theme={world.theme} /><Loading /></>
  if (story) {
    const i = stories.indexOf(story)
    if (storyOpen(player, progress, world, i)) {
      const next = stories[i + 1]
      return (
        <TafelsPlay key={story.key} player={player} mode={world.mode} story={story} onPlayer={onPlayer}
          nextStory={next ? { title: next.title, start: () => go(storyRoute(player.id, world.mode, next.key)) } : undefined} />
      )
    }
  }

  const tables = tablesOf(player, progress)
  const done = storiesDone(progress, world)
  return (
    <div className={`page hx-page ${world.theme}`}>
      <Night theme={world.theme} />
      <TopBar back={() => go(`p/${player.id}/rekenen/tafels`)} title={world.title} right={<StarCount n={player.stars} />} />
      <section className="hx-intro">
        <div className="hx-intro-art"><Scene k={world.cover} /></div>
        <div className="hx-intro-text">
          <h1>{world.heading}</h1>
          <p>{world.intro}</p>
          <p className="hx-intro-meta">
            Je oefent {tables.length === 1 ? 'de tafel' : 'de tafels'} van {tables.join(', ')}. {done > 0 ? `Je hebt ${done} van de ${stories.length} verhalen uit.` : ''}
          </p>
        </div>
      </section>
      <div className="hx-grid">
        {stories.map((s, i) => {
          const stand = progress?.stories?.[s.key]
          const open = storyOpen(player, progress, world, i)
          return (
            <button key={s.key} className={`hx-card ${open ? '' : 'locked'} ${stand ? 'done' : ''}`}
              disabled={!open} onClick={() => { sfx.tap(); go(storyRoute(player.id, world.mode, s.key)) }}>
              <div className="hx-card-art">
                <Scene k={s.chapters[0].scene} />
                {!open && <span className="hx-card-lock"><Lock size={58} /></span>}
                <span className="hx-card-num">{i + 1}</span>
              </div>
              <div className="hx-card-title">{s.title}</div>
              <div className="hx-card-text">{open ? s.teaser : `Speel eerst "${stories[i - 1].title}" uit. Dan gaat dit verhaal open.`}</div>
              <div className="hx-card-foot">
                {stand ? (
                  <span className="hx-card-stars">
                    {[0, 1, 2].map((k) => <StarIcon key={k} size={30} filled={k < stand.best_stars} />)}
                    {stand.best_stars >= 4 && <SuperStar size={38} />}
                    <span>{stand.best_stars >= 4 ? 'Perfect uitgespeeld!' : stand.best_stars === 3 ? 'Uitgespeeld!' : 'Uitgespeeld. Lukt het ook met 3 sterren?'}</span>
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
