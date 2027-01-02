// Small sounds made in the browser with the Web Audio API: no sound files.
// The speaker button in the top bar turns them off (kept in localStorage).

let ctx: AudioContext | null = null
const KEY = 'school-spark-sound'

export function soundOn(): boolean {
  return localStorage.getItem(KEY) !== 'off'
}

export function setSoundOn(on: boolean) {
  localStorage.setItem(KEY, on ? 'on' : 'off')
}

function audio(): AudioContext | null {
  if (!soundOn()) return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  // After a call or a locked phone an iPhone says 'interrupted'.
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
  return ctx
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18, slideTo?: number) {
  const a = audio()
  if (!a) return
  const t0 = a.currentTime + start
  const osc = a.createOscillator()
  const gain = a.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur)
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(gain).connect(a.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

export const sfx = {
  tap: () => tone(880, 0, 0.06, 'triangle', 0.06),
  correct: () => {
    tone(1046.5, 0, 0.16, 'triangle', 0.16)
    tone(1568, 0.09, 0.28, 'triangle', 0.14)
    tone(2093, 0.18, 0.3, 'sine', 0.06)
  },
  streak: () => {
    ;[1318.5, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.06, 0.18, 'sine', 0.08))
  },
  wrong: () => {
    tone(330, 0, 0.18, 'triangle', 0.12, 260)
    tone(262, 0.16, 0.26, 'triangle', 0.1, 220)
  },
  // A digit is missing: a question, not a mistake.
  more: () => {
    tone(660, 0, 0.1, 'triangle', 0.1)
    tone(880, 0.1, 0.16, 'triangle', 0.1)
  },
  tick: () => tone(660, 0, 0.09, 'square', 0.05),
  go: () => tone(1320, 0, 0.25, 'square', 0.06),
  star: (i: number) => {
    tone(784 * Math.pow(1.26, i), 0, 0.25, 'triangle', 0.15)
    tone(1568 * Math.pow(1.26, i), 0.05, 0.3, 'sine', 0.06)
  },
  // The superster of a perfect round: a run up and a shimmer on top.
  superstar: () => {
    ;[1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.08, 0.3, 'triangle', 0.13))
    ;[3136, 3520, 4186, 3520, 4186].forEach((f, i) => tone(f, 0.45 + i * 0.09, 0.3, 'sine', 0.045))
    tone(2093, 0.45, 0.9, 'triangle', 0.09)
  },
  fanfare: () => {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
    const at = [0, 0.12, 0.24, 0.36, 0.52, 0.62]
    notes.forEach((f, i) => tone(f, at[i], i === notes.length - 1 ? 0.6 : 0.16, 'triangle', 0.15))
    ;[2093, 2637, 3136].forEach((f, i) => tone(f, 0.7 + i * 0.07, 0.25, 'sine', 0.05))
  },
  // Heksenbos: a new page of the story, the witch laughing, a task done.
  spooky: () => {
    tone(196, 0, 0.5, 'sine', 0.1, 147)
    tone(233, 0.18, 0.6, 'sine', 0.07, 175)
    tone(1865, 0.5, 0.5, 'sine', 0.025, 1568)
  },
  cackle: () => {
    ;[880, 784, 880, 698, 784, 622].forEach((f, i) => tone(f, i * 0.085, 0.09, 'sawtooth', 0.035, f * 0.9))
  },
  // Elfendorp: sleigh bells for a new page of the story.
  jingle: () => {
    ;[0, 0.16, 0.32, 0.56].forEach((t, i) => {
      tone(2349, t, 0.12, 'triangle', 0.07)
      tone(3136, t + 0.01, 0.14, 'sine', 0.045)
      if (i === 3) tone(2794, t + 0.12, 0.4, 'triangle', 0.06)
    })
  },
  // Eenhoornvallei: a soft run of notes for a new page of the story.
  shimmer: () => {
    ;[659.25, 880, 1108.7, 1318.5, 1760].forEach((f, i) => tone(f, i * 0.09, 0.4, 'sine', 0.07))
    tone(2637, 0.5, 0.6, 'sine', 0.03)
  },
  magic: () => {
    ;[784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, i * 0.07, 0.3, 'sine', 0.08))
    tone(2637, 0.4, 0.5, 'triangle', 0.04)
  },
  // Doolhof: an animal is found, a gem is found.
  found: () => {
    ;[784, 1046.5, 1318.5, 1568].forEach((f, i) => tone(f, i * 0.07, 0.22, 'triangle', 0.13))
    tone(2093, 0.3, 0.4, 'sine', 0.06, 2637)
  },
  gem: () => {
    ;[1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.05, 0.25, 'sine', 0.07))
  },
  end: () => {
    ;[392, 523.25, 659.25].forEach((f, i) => tone(f, i * 0.1, 0.3, 'triangle', 0.12))
  },
}
