// Open Graph images, rendered at build time and prerendered to static PNGs (see the og routes in
// nuxt.config.ts). satori lays the card out as SVG, resvg (WASM, no native build) rasterises it.
//
//   /og/site.png, /og/about.png, /og/projects.png, /og/writing.png   one card per page
//   /og/writing/<slug>.png                                            one card per post
//
// The cards are the site's own world at 1200 x 630: an ochre wall, cobalt enamel plates with a
// white keyline and rivets, the post's house number and its address on the street.
import satori from 'satori'
import { initWasm, Resvg } from '@resvg/resvg-wasm'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { queryCollection } from '@nuxt/content/server'
import { author, projects } from '../../../app/data/site'
import vi from '../../../i18n/locales/vi.json'
import en from '../../../i18n/locales/en.json'

const W = 1200
const H = 630

const C = {
  wall: '#dca63e',
  ink: '#231a0c',
  inkSoft: '#4a3513',
  enamel: '#1b3f95',
  enamelInk: '#f3efe3',
  enamelSoft: '#c9d2ea',
  kind: { security: '#a3261b', protocol: '#2f5d4b', engineering: '#1b3f95', ai: '#8a5a12', note: '#5b4a2e' } as Record<string, string>,
}

// --- Rendering setup -------------------------------------------------------------------------
let wasmReady: Promise<void> | null = null
function ensureWasm() {
  wasmReady ??= (async () => {
    const require = createRequire(import.meta.url)
    await initWasm(await readFile(require.resolve('@resvg/resvg-wasm/index_bg.wasm')))
  })()
  return wasmReady
}

type Font = { name: string; data: ArrayBuffer; weight: 500 | 600 | 800 | 900; style: 'normal' }
let fontsReady: Promise<Font[]> | null = null
function loadFonts() {
  fontsReady ??= (async () => {
    const storage = useStorage('assets:server')
    const load = async (file: string) => {
      const raw = (await storage.getItemRaw(`og/${file}`)) as Uint8Array
      return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer
    }
    return [
      { name: 'Big Shoulders', data: await load('BigShoulders-Black.ttf'), weight: 900, style: 'normal' },
      { name: 'Big Shoulders', data: await load('BigShoulders-ExtraBold.ttf'), weight: 800, style: 'normal' },
      { name: 'Be Vietnam Pro', data: await load('BeVietnamPro-Medium.ttf'), weight: 500, style: 'normal' },
      { name: 'Be Vietnam Pro', data: await load('BeVietnamPro-SemiBold.ttf'), weight: 600, style: 'normal' },
      { name: 'JetBrains Mono', data: await load('JetBrainsMono-Medium.ttf'), weight: 500, style: 'normal' },
    ]
  })()
  return fontsReady
}

// A tiny element builder in the shape satori expects (no JSX in a Nitro route).
type Node = { type: string; props: Record<string, unknown> } | string
function h(type: string, style: Record<string, unknown>, ...children: (Node | Node[] | false | null | undefined)[]): Node {
  const kids = children.flat().filter((c): c is Node => c !== false && c !== null && c !== undefined)
  return { type, props: { style: { display: 'flex', ...style }, children: kids.length === 1 ? kids[0] : kids } }
}

// --- The world's parts -------------------------------------------------------------------------
function rivet(pos: Record<string, unknown>, size = 14) {
  return h('div', {
    position: 'absolute',
    width: size,
    height: size,
    borderRadius: size,
    backgroundImage: 'radial-gradient(circle at 35% 30%, #f1f3f6 0%, #a9b0bb 55%, #6d7480 100%)',
    ...pos,
  })
}

// An enamel plate: cobalt ground, white keyline inset from the edge, rivets left and right.
function plate(children: Node[], opts: { padding: string; radius?: number; keyline?: number; rivets?: 'sides' | 'top'; bg?: string; size?: number }) {
  const r = opts.radius ?? 22
  const k = opts.keyline ?? 11
  return h(
    'div',
    {
      position: 'relative',
      flexDirection: 'column',
      ...(opts.size ? { width: opts.size, height: opts.size, flexShrink: 0 } : {}),
      backgroundColor: opts.bg ?? C.enamel,
      backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0) 40%, rgba(0,0,0,0.08))',
      borderRadius: r,
      padding: opts.padding,
      color: C.enamelInk,
      boxShadow: '0 4px 2px -2px rgba(30,18,2,0.35), 0 26px 40px -22px rgba(30,18,2,0.65)',
    },
    h('div', { position: 'absolute', top: k, left: k, right: k, bottom: k, border: `4px solid ${C.enamelInk}`, borderRadius: r - k + 3 }),
    opts.rivets === 'top'
      ? rivet({ top: 6, left: '50%', marginLeft: -6 }, 12)
      : [rivet({ top: '50%', left: 22, marginTop: -7 }), rivet({ top: '50%', right: 22, marginTop: -7 })],
    ...children,
  )
}

function houseNumber(n: number | string, size = 132, bg = C.enamel) {
  const label = typeof n === 'number' ? String(n).padStart(2, '0') : n
  return plate(
    [
      h(
        'div',
        { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', fontFamily: 'Big Shoulders', fontWeight: 900, fontSize: size * 0.58, lineHeight: 1, paddingTop: size * 0.1 },
        label,
      ),
    ],
    { padding: '0', radius: size * 0.16, keyline: size * 0.065, rivets: 'top', bg, size },
  )
}

// The street sign: "PHỐ <NAME>" (or "<NAME> ST.") with a sub line.
function streetSign(name: string, sub: string, lang: 'vi' | 'en', size: number) {
  const type = lang === 'vi' ? 'PHỐ' : 'ST.'
  const typeEl = h('div', { fontFamily: 'Big Shoulders', fontWeight: 800, fontSize: size * 0.36, letterSpacing: size * 0.09, marginTop: size * 0.26, color: C.enamelInk }, type)
  return plate(
    [
      h(
        'div',
        { alignItems: 'flex-start', gap: size * 0.22 },
        lang === 'vi' && typeEl,
        h('div', { fontFamily: 'Big Shoulders', fontWeight: 900, fontSize: size, lineHeight: 1.12, letterSpacing: size * 0.012, whiteSpace: 'nowrap' }, name.toUpperCase()),
        lang === 'en' && typeEl,
      ),
      h('div', { fontFamily: 'Big Shoulders', fontWeight: 800, fontSize: size * 0.24, letterSpacing: size * 0.06, color: C.enamelSoft, marginTop: size * 0.06 }, sub.toUpperCase()),
    ],
    { padding: `${size * 0.26}px ${size * 0.6}px ${size * 0.3}px` },
  )
}

// The wall: ochre lime-wash with a soft light from the top left.
function wall(...children: Node[]) {
  return h(
    'div',
    {
      width: W,
      height: H,
      position: 'relative',
      flexDirection: 'column',
      backgroundColor: C.wall,
      backgroundImage:
        'radial-gradient(circle at 18% 12%, rgba(255,236,190,0.45) 0%, rgba(255,236,190,0) 45%), radial-gradient(circle at 92% 96%, rgba(150,95,20,0.22) 0%, rgba(150,95,20,0) 50%)',
      color: C.ink,
      fontFamily: 'Be Vietnam Pro',
    },
    ...children,
  )
}

function signature() {
  return h(
    'div',
    { alignItems: 'center', gap: 18 },
    h('div', { fontFamily: 'JetBrains Mono', fontWeight: 500, fontSize: 24, color: C.inkSoft }, `${author.streetName} · aniadev.github.io`),
    houseNumber('A', 64),
  )
}

// --- Cards -----------------------------------------------------------------------------------
// The role line from the home page ("A | B | C"), set on two lines: first role, then the rest.
const roles = vi.home.lead.replace(/\{'\|'\}/g, '|').replace(/\u00a0/g, ' ').split('|').map((r) => r.trim())
function roleLines(fontSize: number) {
  return h(
    'div',
    { flexDirection: 'column', gap: 4, fontSize, fontWeight: 600, lineHeight: 1.3 },
    h('div', {}, `${roles[0]} |`),
    h('div', {}, roles.slice(1).join(' | ')),
  )
}

function homeCard() {
  const houses = projects.filter((p) => p.featured)
  return wall(
    h(
      'div',
      { flexGrow: 1, padding: '64px 72px', justifyContent: 'space-between', alignItems: 'center', gap: 40 },
      h(
        'div',
        { flexDirection: 'column', gap: 44, width: 660 },
        h('div', { transform: 'rotate(-1deg)' }, streetSign(author.streetName, `${author.nickname} · Hà Nội`, 'vi', 92)),
        roleLines(32),
      ),
      h(
        'div',
        { flexDirection: 'column', gap: 22 },
        houses.map((p, i) =>
          h(
            'div',
            { alignItems: 'center', gap: 22 },
            houseNumber(i + 1, 92),
            h('div', { fontFamily: 'Big Shoulders', fontWeight: 900, fontSize: 44, letterSpacing: 1.5 }, p.name.toUpperCase()),
          ),
        ),
      ),
    ),
  )
}

function pageCard(name: string, sub: string) {
  return wall(
    h(
      'div',
      { flexGrow: 1, flexDirection: 'column', justifyContent: 'space-between', padding: '64px 80px 56px' },
      h('div', { transform: 'rotate(-1deg)' }, streetSign(name, sub, 'vi', 104)),
      roleLines(38),
      h('div', { justifyContent: 'flex-end' }, signature()),
    ),
  )
}

type Post = { path: string; title: string; summary?: string; date?: string; kind?: string; lang?: string; readingTime?: number }

function postCard(post: Post, number: number) {
  const lang = post.lang === 'en' ? 'en' : 'vi'
  const t = lang === 'vi' ? vi : en
  const kindLabel = post.kind ? (t.kind as Record<string, string>)[post.kind] ?? post.kind : ''
  const num = String(number).padStart(2, '0')
  const address = [
    t.street.number.replace('{n}', num),
    kindLabel && t.street.lane.replace('{name}', kindLabel),
    t.street.street.replace('{name}', t.writing.title),
  ]
    .filter(Boolean)
    .join(' · ')
  const len = post.title.length
  const size = len <= 38 ? 84 : len <= 64 ? 70 : len <= 90 ? 60 : 52
  const date = post.date ? String(post.date).slice(0, 10) : ''
  const reading = post.readingTime ? t.writing.readingTime.replace('{n}', String(post.readingTime)) : ''
  return wall(
    h(
      'div',
      { flexGrow: 1, flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px 56px' },
      h('div', { fontFamily: 'JetBrains Mono', fontWeight: 500, fontSize: 26, color: C.inkSoft }, address),
      h(
        'div',
        { alignItems: 'flex-start', gap: 40 },
        houseNumber(number, 150),
        h(
          'div',
          { flexDirection: 'column', flex: 1, gap: 18 },
          h('div', { fontFamily: 'Big Shoulders', fontWeight: 900, fontSize: size, lineHeight: 1.06, lineClamp: 3, display: 'block' }, post.title),
        ),
      ),
      h(
        'div',
        { justifyContent: 'space-between', alignItems: 'center' },
        h(
          'div',
          { alignItems: 'center', gap: 22, fontFamily: 'JetBrains Mono', fontWeight: 500, fontSize: 24, color: C.inkSoft },
          kindLabel &&
            h(
              'div',
              {
                backgroundColor: C.kind[post.kind ?? 'note'] ?? C.kind.note,
                color: '#f6f2e7',
                borderRadius: 10,
                padding: '8px 18px 6px',
                fontFamily: 'Big Shoulders',
                fontWeight: 800,
                fontSize: 28,
                letterSpacing: 2,
                boxShadow: 'inset 0 0 0 3px rgba(0,0,0,0), 0 2px 2px rgba(30,18,2,0.3)',
                border: '3px solid rgba(246,242,231,0.85)',
              },
              kindLabel.toUpperCase(),
            ),
          date && h('div', {}, date),
          reading && h('div', {}, reading),
        ),
        signature(),
      ),
    ),
  )
}

// --- Handler ---------------------------------------------------------------------------------
export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path') ?? ''
  if (!path.endsWith('.png')) throw createError({ statusCode: 404 })
  const key = path.slice(0, -4)

  let tree: Node
  if (key === 'site') tree = homeCard()
  else if (key === 'about') tree = pageCard(vi.about.street, `${author.streetName} · ${vi.about.title}`)
  else if (key === 'projects') tree = pageCard(vi.projects.title, `${author.streetName} · aniadev`)
  else if (key === 'writing') tree = pageCard(vi.writing.title, `${author.streetName} · aniadev`)
  else if (key.startsWith('writing/')) {
    const all = (await queryCollection(event, 'writing').select('path', 'title', 'summary', 'date', 'kind', 'lang', 'readingTime', 'draft').all()) as (Post & { draft?: boolean })[]
    const post = all.find((p) => p.path === `/${key}`)
    if (!post) throw createError({ statusCode: 404 })
    tree = postCard(post, houseNumbers(all).get(post.path) ?? 0)
  } else throw createError({ statusCode: 404 })

  const [fonts] = await Promise.all([loadFonts(), ensureWasm()])
  const svg = await satori(tree as never, { width: W, height: H, fonts })
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng()

  setHeader(event, 'content-type', 'image/png')
  setHeader(event, 'cache-control', 'public, max-age=31536000, immutable')
  return png
})
