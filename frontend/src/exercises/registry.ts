// The curriculum: subjects, and per subject the exercises with the school
// years (groepen) they are meant for. An exercise without a component is
// shown as "Binnenkort". To add one: give it a component in App.tsx (see
// the tables), register its answer checker in internal/game/game.go and set
// available to true here.

export type SubjectKey = 'rekenen' | 'taal'

export type SubjectDef = { key: SubjectKey; title: string; tagline: string; color: string; icon: string }

export const SUBJECTS: SubjectDef[] = [
  { key: 'rekenen', title: 'Rekenen', tagline: 'Sommen, tafels en getallen', color: 'var(--pink)', icon: '123' },
  { key: 'taal', title: 'Taal', tagline: 'Woorden, lezen en spelling', color: 'var(--blue)', icon: 'abc' },
]

export type ExerciseDef = {
  key: string
  subject: SubjectKey
  title: string
  tagline: string
  groepen: number[]
  available: boolean
}

export const EXERCISES: ExerciseDef[] = [
  { key: 'tafels', subject: 'rekenen', title: 'Keersommen', tagline: 'De tafels van 1 tot en met 10', groepen: [3, 4, 5, 6, 7, 8], available: true },
  { key: 'plusmin', subject: 'rekenen', title: 'Plus en min tot 100', tagline: 'Optellen en aftrekken', groepen: [3, 4, 5], available: false },
  { key: 'klok', subject: 'rekenen', title: 'Klokkijken', tagline: 'Hele en halve uren, kwartieren', groepen: [3, 4, 5], available: false },
  { key: 'delen', subject: 'rekenen', title: 'Deelsommen', tagline: 'De tafels andersom', groepen: [5, 6, 7, 8], available: false },
  { key: 'spelling', subject: 'taal', title: 'Spelling', tagline: 'Woorden goed schrijven', groepen: [3, 4, 5, 6, 7, 8], available: false },
  { key: 'lezen', subject: 'taal', title: 'Woorden lezen', tagline: 'Snel en goed lezen', groepen: [3, 4, 5], available: false },
]

// exercisesFor: the exercises of a subject for a groep; groep 0 (a parent)
// gets all of them.
export function exercisesFor(subject: SubjectKey, groep: number): ExerciseDef[] {
  return EXERCISES.filter((e) => e.subject === subject && (groep === 0 || e.groepen.includes(groep)))
}

// defaultTables: what a groep usually practises (eind groep 4: 1, 2, 5 en 10
// zeker, en vaak 3 en 4; vanaf groep 5 alle tafels).
export function defaultTables(groep: number): number[] {
  if (groep === 0) return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  if (groep <= 3) return [1, 2, 5, 10]
  if (groep === 4) return [1, 2, 3, 4, 5, 10]
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
}
