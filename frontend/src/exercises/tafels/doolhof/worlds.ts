// The worlds of the Doolhof. Every maze is in the next world, so there is
// always something new to see; after the last one they start again (with
// bigger mazes). A world is only colours and shapes: the walls, the ground
// and the animals (pals) that are lost there. Adding one: append it here
// (the order is the order of play).
//
// No drawing code here, so the pages can use the names without loading
// three.js.

export type PalKind = 'konijn' | 'pinguin' | 'beertje' | 'draakje' | 'schildpad' | 'lam' | 'vosje' | 'katje'

export type MazeWorld = {
  key: string
  title: string
  pals: string // "konijntjes"
  pal: PalKind
  palColors: [string, string][] // body and detail; the next colours come when the world comes back
  sky: [string, string] // top and bottom of the background
  ground: string
  tiles: [string, string]
  wall: string
  cap: string
  decor: { shape: 'leaf' | 'snow' | 'drop' | 'crystal' | 'coral' | 'puff' | 'star'; colors: string[] }
  bits: string[] // small things on the walls: flowers, sweets, lights
  props: 'tree' | 'pine' | 'lolly' | 'crystal' | 'weed' | 'puff' | 'pumpkin' | 'planet'
  propColors: [string, string]
  castle: [string, string] // walls, roofs
  gate: string // the glow of a gate
  light: { sky: string; ground: string; sun: string; power: number }
  specks: string // fireflies, snowflakes, bubbles
  drift: number // specks go up (1), down (-1) or float (0)
}

export const MAZE_WORLDS: MazeWorld[] = [
  {
    key: 'tuin', title: 'De Tovertuin', pals: 'konijntjes', pal: 'konijn', palColors: [['#fff4ea', '#ff9ec4'], ['#c9a184', '#ffd9c2'], ['#ffd23f', '#fff3b0']],
    sky: ['#8fd8ff', '#dff6d8'], ground: '#8fd672', tiles: ['#fbe9c0', '#f4dca6'], wall: '#3f9e54', cap: '#58bd62',
    decor: { shape: 'leaf', colors: ['#4bb35c', '#5cc766', '#3f9e54', '#74d673'] }, bits: ['#ff7eb6', '#fff06a', '#ffffff', '#b78bff'],
    props: 'tree', propColors: ['#57bf60', '#9a6a45'], castle: ['#fff1f8', '#ff7eb6'], gate: '#ff5fc0',
    light: { sky: '#ffffff', ground: '#9fd48a', sun: '#fff1cf', power: 2.4 }, specks: '#fff7a8', drift: 0,
  },
  {
    key: 'sneeuw', title: 'Sneeuwland', pals: 'pinguïns', pal: 'pinguin', palColors: [['#34457a', '#ffb23e'], ['#7a4fa8', '#ffb23e'], ['#ffc928', '#ff8a3c']],
    sky: ['#6fa8f5', '#e2f4ff'], ground: '#eef8ff', tiles: ['#c9e6fb', '#b9dcf7'], wall: '#79bdf0', cap: '#ffffff',
    decor: { shape: 'snow', colors: ['#ffffff', '#f1faff', '#e0f2ff'] }, bits: ['#ffffff', '#a8e4ff', '#ff6f7f'],
    props: 'pine', propColors: ['#3f9a86', '#ffffff'], castle: ['#dff3ff', '#5f93ff'], gate: '#7a5cff',
    light: { sky: '#ffffff', ground: '#a9cff5', sun: '#fff3e0', power: 2.1 }, specks: '#ffffff', drift: -1,
  },
  {
    key: 'snoep', title: 'Snoepland', pals: 'gombeertjes', pal: 'beertje', palColors: [['#ff5a6e', '#ffb3bd'], ['#4fc3ff', '#c4ecff'], ['#ffc928', '#fff0a8']],
    sky: ['#ffb3e0', '#fff2c9'], ground: '#ffd9ee', tiles: ['#fff6e4', '#ffe9cf'], wall: '#ff8fc4', cap: '#ffffff',
    decor: { shape: 'drop', colors: ['#7ee0c3', '#ffd45c', '#a78bff', '#ff6f91', '#6cc7ff'] }, bits: ['#ff4f7b', '#46cfa3', '#ffd21f', '#5fb4ff'],
    props: 'lolly', propColors: ['#ff5fa8', '#ffffff'], castle: ['#a8643f', '#ff8fc4'], gate: '#15b8a0',
    light: { sky: '#ffffff', ground: '#ffc7e3', sun: '#fff2da', power: 2.2 }, specks: '#ffffff', drift: 0,
  },
  {
    key: 'kristal', title: 'De Kristalgrot', pals: 'draakjes', pal: 'draakje', palColors: [['#58dc8c', '#ffd45c'], ['#ff7ab8', '#ffe45c'], ['#ffcf3a', '#ff8a5c']],
    sky: ['#120a35', '#3b1f7a'], ground: '#2b1b5c', tiles: ['#a493f0', '#9484e6'], wall: '#35246f', cap: '#4a3596',
    decor: { shape: 'crystal', colors: ['#6ff2ff', '#c98bff', '#ff7de0', '#8fa6ff'] }, bits: ['#8ff7ff', '#ff9df0'],
    props: 'crystal', propColors: ['#8ff0ff', '#c98bff'], castle: ['#6d57c9', '#6ff2ff'], gate: '#ffd45c',
    light: { sky: '#cdbcff', ground: '#4a2f9c', sun: '#ffd6ff', power: 1.7 }, specks: '#8ff7ff', drift: 0,
  },
  {
    key: 'zee', title: 'Onder de zee', pals: 'schildpadjes', pal: 'schildpad', palColors: [['#8fe06a', '#c2773f'], ['#7fd8e8', '#8f63d6'], ['#ffd84d', '#e8952c']],
    sky: ['#0c6fb8', '#48cfd6'], ground: '#f2dca0', tiles: ['#fff0c4', '#f7e3ab'], wall: '#1f8fa8', cap: '#2fb3bd',
    decor: { shape: 'coral', colors: ['#ff7f6b', '#ff5f9e', '#ffb347', '#b877ff'] }, bits: ['#ffffff', '#ffd45c', '#ff8fc7'],
    props: 'weed', propColors: ['#2fcf8a', '#1fa877'], castle: ['#ffd9c2', '#ff7f9e'], gate: '#ff5fa8',
    light: { sky: '#d9fbff', ground: '#3fb0c0', sun: '#eaffff', power: 2 }, specks: '#e6ffff', drift: 1,
  },
  {
    key: 'wolken', title: 'Het Wolkenrijk', pals: 'lammetjes', pal: 'lam', palColors: [['#ffffff', '#5a4a6e'], ['#ffd0e6', '#7a4a6e'], ['#ffe58a', '#a8742c']],
    sky: ['#ff9fd0', '#ffe6b8'], ground: '#ffd7ea', tiles: ['#d8ccff', '#cbbcff'], wall: '#f4f0ff', cap: '#ffffff',
    decor: { shape: 'puff', colors: ['#ffffff', '#fdf3ff', '#f0eaff'] }, bits: ['#ffd45c', '#ff9ecf', '#8fd4ff'],
    props: 'puff', propColors: ['#ffffff', '#ffe3f2'], castle: ['#ffffff', '#9b6bff'], gate: '#ff6a3d',
    light: { sky: '#ffffff', ground: '#ffc0dd', sun: '#ffe9c4', power: 1.8 }, specks: '#ffffff', drift: 0,
  },
  {
    key: 'herfst', title: 'Het Pompoenbos', pals: 'vosjes', pal: 'vosje', palColors: [['#ff8a3c', '#ffffff'], ['#8a6bd8', '#ffffff'], ['#ffd23f', '#fffbe0']],
    sky: ['#3b2a78', '#ff9a5c'], ground: '#a8763f', tiles: ['#f0cd8c', '#e6bf7a'], wall: '#a3482a', cap: '#c9602f',
    decor: { shape: 'leaf', colors: ['#e8672c', '#f59a2d', '#cf4527', '#f7bf45'] }, bits: ['#fff0a0', '#ff5a3c', '#ffc94d'],
    props: 'pumpkin', propColors: ['#ff8a24', '#4f8f3a'], castle: ['#7a5aa8', '#ff8a24'], gate: '#5ff0ff',
    light: { sky: '#ffe3c9', ground: '#8a5a50', sun: '#ffc27a', power: 2.3 }, specks: '#ffe08a', drift: 0,
  },
  {
    key: 'sterren', title: 'De Sterrenruimte', pals: 'sterrenkatjes', pal: 'katje', palColors: [['#b9a2ff', '#ffd45c'], ['#7fe0ff', '#ff8fc7'], ['#ffd84d', '#ff7eb6']],
    sky: ['#050420', '#2a1466'], ground: '#15103f', tiles: ['#3f7de0', '#366fd0'], wall: '#4b2fa0', cap: '#7a52e0',
    decor: { shape: 'star', colors: ['#ffd45c', '#ffef9a', '#ff9de0', '#8fe8ff'] }, bits: ['#ffffff', '#ffe37a'],
    props: 'planet', propColors: ['#ff9f6b', '#8be9fd'], castle: ['#dfe6ff', '#ff5fc0'], gate: '#5dff9b',
    light: { sky: '#d6d0ff', ground: '#33208a', sun: '#ffffff', power: 2 }, specks: '#ffffff', drift: 0,
  },
]

export const worldOfLevel = (level: number) => MAZE_WORLDS[(Math.max(1, level) - 1) % MAZE_WORLDS.length]

// The animals of a level: the world, and which colours (0, 1 or 2: gold).
export const colorOfLevel = (level: number) => Math.min(2, Math.floor((Math.max(1, level) - 1) / MAZE_WORLDS.length))
