// A story: what a round shows around the sums. The night sky behind the
// page, a page of the story (a chapter, or the ending) and the bar above
// the sums with the task of the chapter.
import { Avatar, StarIcon, useUnicorn } from '../../../components/common'
import type { Player } from '../../../lib/api'
import { Scene, TaskIconSvg } from './Scenes'
import { fill, type Story } from './stories'

// Night covers the pastel sky of the app with the sky of a story world:
// a dark night (the Heksenbos), a green winter night with snow (elf) or a
// purple dusk (eenhoorn).
export function Night({ theme = '' }: { theme?: string }) {
  return (
    <div className={`hx-night ${theme}`} aria-hidden>
      {theme === 'elf' && Array.from({ length: 18 }, (_, i) => (
        <span key={i} className="hx-flake" style={{ left: `${(i * 59 + 7) % 100}%`, animationDelay: `${-(i * 1.3) % 9}s`, animationDuration: `${8 + (i % 5) * 1.6}s`, fontSize: `${12 + (i % 4) * 5}px` }}>✦</span>
      ))}
      {theme === 'eenhoorn' && Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="twinkle" style={{ left: `${(i * 61 + 11) % 100}%`, top: `${(i * 37 + 5) % 80}%`, animationDelay: `${(i % 5) * 0.7}s` }}>✦</span>
      ))}
    </div>
  )
}

// StoryPage shows chapter number `chapter` of the story; the number after
// the last chapter is the ending.
export function StoryPage({ player, story, chapter, onNext }: { player: Player; story: Story; chapter: number; onNext: () => void }) {
  const unicorn = useUnicorn(player.avatar)?.name ?? 'je eenhoorn'
  const ch = story.chapters[chapter]
  const page = ch ?? story.ending
  return (
    <div className={`hx-story ${ch ? '' : 'ending'}`} key={chapter}>
      <div className="hx-art">
        <Scene k={page.scene} />
        <div className="hx-me"><Avatar k={player.avatar} size={96} /></div>
      </div>
      <div className="hx-body">
        <div className="hx-kicker">{ch ? `Hoofdstuk ${chapter + 1} van ${story.chapters.length}` : 'Het einde'}</div>
        <h1 className="hx-title">{page.title}</h1>
        {page.text.map((t, i) => (
          <p key={i} className="hx-p" style={{ animationDelay: `${0.2 + i * 0.45}s` }}>{fill(t, player.name, unicorn)}</p>
        ))}
      </div>
      {ch && (
        <div className="hx-task">
          <span className="hx-task-icons">
            {Array.from({ length: ch.sums }, (_, i) => <TaskIconSvg key={i} k={ch.icon} size={40} />)}
          </span>
          <span className="hx-task-text"><b>Jouw opdracht</b>{ch.task}</span>
        </div>
      )}
      <div className="hx-foot">
        <button className="big-btn pink hx-next" onClick={onNext}>{!ch ? 'Naar de uitslag' : chapter === 0 ? 'Begin!' : 'Verder'}</button>
      </div>
    </div>
  )
}

// ChapterBar is shown above the sums: the task and one icon per sum of
// the chapter; done of them are finished.
export function ChapterBar({ story, chapter, done }: { story: Story; chapter: number; done: number }) {
  const ch = story.chapters[Math.min(chapter, story.chapters.length - 1)]
  return (
    <div className="hx-bar">
      <div className="hx-bar-text">
        <span className="hx-bar-kicker">Hoofdstuk {chapter + 1} van {story.chapters.length}</span>
        <b>{ch.task}</b>
      </div>
      <div className="hx-bar-icons">
        {Array.from({ length: ch.sums }, (_, i) => (
          <span key={i} className={`hx-ico ${i < done ? 'done' : ''}`}>
            <TaskIconSvg k={ch.icon} size={52} />
            {i < done && <span className="hx-ico-star"><StarIcon size={34} /></span>}
          </span>
        ))}
      </div>
      <div className="hx-dots">
        {story.chapters.map((_, i) => <span key={i} className={`hx-dot ${i < chapter ? 'done' : i === chapter ? 'now' : ''}`} />)}
      </div>
    </div>
  )
}
