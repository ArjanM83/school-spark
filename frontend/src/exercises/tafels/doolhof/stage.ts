// Loading the 3D part of the Doolhof, and the one stage (canvas and WebGL
// renderer) that all its pages share. three.js is a file of its own that
// only this game loads; Setup asks for it early (preload), so it is there
// when the player taps the card.
import type { Stage } from './view'

type ViewModule = typeof import('./view')
let module: Promise<ViewModule> | null = null

export function loadView(): Promise<ViewModule> {
  module ??= import('./view').then((m) => {
    sessionStorage.removeItem(RETRY)
    return m
  }).catch((e) => {
    module = null
    throw e
  })
  return module
}

export function preload() {
  window.setTimeout(() => loadView().catch(() => {}), 300)
}

// An app that stayed open over an update asks for a file that is gone: load
// the page again, once. Returns false when that was tried already.
const RETRY = 'school-spark-doolhof-retry'
export function reloadOnce(): boolean {
  if (sessionStorage.getItem(RETRY)) return false
  sessionStorage.setItem(RETRY, '1')
  location.reload()
  return true
}

let stage: Stage | null = null
let timer = 0
// The pages that use the stage now. The page before may clean up after the
// next one has started, so each says who it is.
const owners = new Set<object>()

// holdStage gives the stage, a new one when the browser took the old one
// away. Throws when there is no WebGL.
export function holdStage(m: ViewModule, owner: object): Stage {
  owners.add(owner)
  window.clearTimeout(timer)
  if (stage?.lost) {
    stage.dispose()
    stage = null
  }
  stage ??= new m.Stage()
  return stage
}

// dropStage: a page is done with it. The next page of the game may want it,
// so it goes only after a while.
export function dropStage(owner: object) {
  owners.delete(owner)
  if (owners.size > 0) return
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    stage?.dispose()
    stage = null
  }, 4000)
}
