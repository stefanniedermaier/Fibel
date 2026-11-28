/**
 * Stroke templates for tracing letters: geometry, composing letters into a
 * multigraph (Sch = S + c + h) and the tracing check. Pure functions, no DOM.
 */
import { capitalize } from './text'
import druckschrift from '@/data/schriften/druckschrift/strokes.json'
import schulausgangsschrift from '@/data/schriften/schulausgangsschrift/strokes.json'
import vereinfachteAusgangsschrift from '@/data/schriften/vereinfachte-ausgangsschrift/strokes.json'

export interface Point {
  x: number
  y: number
}

export type Segment =
  | { l: [number, number, number, number] }
  | { a: [number, number, number, number, number, number] }
  /** Cubic Bézier [x0, y0, x1, y1, x2, y2, x3, y3] (connected handwriting). */
  | { c: [number, number, number, number, number, number, number, number] }
  | { p: [number, number] }

export type Stroke = Segment[]

export interface Glyph {
  w: number
  strokes: Stroke[]
  /**
   * Connected scripts, small letters: the first segment starts at (0, ein) and the
   * main stroke ends at (w, aus). Letters of a word join there.
   */
  ein?: number
  aus?: number
  /** Number of segments at the start that form the entry curve. */
  einSegs?: number
  /** Entry curves from other heights (SAS: "55" after o, v, w, b, r), replacing the first `einSegs`. */
  einAlt?: Record<string, Stroke>
}

export interface Script {
  id: string
  name: string
  /** Connected handwriting (VA, SAS): letters of a word are joined. */
  verbunden?: boolean
  /** Slant to the right (SAS): x grows by (100 − y) · neigung; ascenders reach further. */
  neigung?: number
  glyphs: Record<string, Glyph>
}

/** The four school lines (top, middle, base line, bottom). */
export const LINES = { top: 0, middle: 50, base: 100, bottom: 140 } as const
/** Gap between letters of a multigraph. */
export const LETTER_GAP = 16

const SEGMENT_SIZE = { l: 4, a: 6, c: 8, p: 2 } as const

const isNumbers = (v: unknown, n: number) =>
  Array.isArray(v) && v.length === n && v.every((x) => typeof x === 'number' && Number.isFinite(x))

function isSegment(v: unknown): v is Segment {
  if (typeof v !== 'object' || v === null) return false
  const [key, ...more] = Object.keys(v)
  return (
    more.length === 0 &&
    key !== undefined &&
    key in SEGMENT_SIZE &&
    isNumbers((v as Record<string, unknown>)[key], SEGMENT_SIZE[key as keyof typeof SEGMENT_SIZE])
  )
}

const isStroke = (v: unknown): v is Stroke => Array.isArray(v) && v.length > 0 && v.every(isSegment)
const isOptionalNumber = (v: unknown) => v === undefined || typeof v === 'number'

/**
 * Checks a script's JSON when it is loaded, so a broken template fails at once (and in
 * the tests) instead of while a child is tracing.
 */
export function parseScript(raw: unknown): Script {
  const s = raw as Partial<Script> | null
  if (typeof s?.id !== 'string' || typeof s.name !== 'string' || typeof s.glyphs !== 'object')
    throw new Error('Schrift: id, name oder glyphs fehlt')
  for (const [ch, value] of Object.entries(s.glyphs)) {
    const g = value as Partial<Glyph>
    const ok =
      typeof g.w === 'number' &&
      Array.isArray(g.strokes) &&
      g.strokes.every(isStroke) &&
      isOptionalNumber(g.ein) &&
      isOptionalNumber(g.aus) &&
      isOptionalNumber(g.einSegs) &&
      (g.einAlt === undefined || Object.values(g.einAlt).every(isStroke))
    if (!ok) throw new Error(`Schrift ${s.id}: Buchstabe „${ch}“ ist fehlerhaft`)
  }
  return s as Script
}

export const SCRIPTS: Record<string, Script> = Object.fromEntries(
  [druckschrift, vereinfachteAusgangsschrift, schulausgangsschrift].map((raw) => {
    const script = parseScript(raw)
    return [script.id, script]
  }),
)

/** The two connected scripts taught in grade 2 (the parents choose one). */
export type Schreibschrift = 'va' | 'sas'
export const SCHREIBSCHRIFTEN: Record<Schreibschrift, { id: string; name: string }> = {
  va: { id: 'vereinfachte-ausgangsschrift', name: 'Vereinfachte Ausgangsschrift (VA)' },
  sas: { id: 'schulausgangsschrift', name: 'Schulausgangsschrift (SAS)' },
}

// --- Geometry ------------------------------------------------------------------

const rad = (deg: number) => (deg * Math.PI) / 180

/** Points along a segment, roughly every `step` units. */
export function segmentPoints(segment: Segment, step = 2): Point[] {
  if ('p' in segment) return [{ x: segment.p[0], y: segment.p[1] }]
  if ('l' in segment) {
    const [x1, y1, x2, y2] = segment.l
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step))
    return Array.from({ length: n + 1 }, (_, i) => ({
      x: x1 + ((x2 - x1) * i) / n,
      y: y1 + ((y2 - y1) * i) / n,
    }))
  }
  if ('c' in segment) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = segment.c
    const approx =
      Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)
    const n = Math.max(2, Math.ceil(approx / step))
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n
      const u = 1 - t
      const a = u * u * u
      const b = 3 * u * u * t
      const c = 3 * u * t * t
      const d = t * t * t
      return { x: a * x0 + b * x1 + c * x2 + d * x3, y: a * y0 + b * y1 + c * y2 + d * y3 }
    })
  }
  const [cx, cy, rx, ry, from, to] = segment.a
  const approxLength = (Math.abs(to - from) / 360) * Math.PI * (rx + ry)
  const n = Math.max(2, Math.ceil(approxLength / step))
  return Array.from({ length: n + 1 }, (_, i) => {
    const angle = rad(from + ((to - from) * i) / n)
    return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) }
  })
}

export function strokePoints(stroke: Stroke, step = 2): Point[] {
  const points: Point[] = []
  for (const segment of stroke) {
    const pts = segmentPoints(segment, step)
    // Skip the first point of a following segment (it is the previous end point).
    points.push(...(points.length > 0 ? pts.slice(1) : pts))
  }
  return points
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function polylineLength(points: readonly Point[]): number {
  let length = 0
  for (let i = 1; i < points.length; i++) length += distance(points[i - 1]!, points[i]!)
  return length
}

/** Evenly spaced checkpoints along a polyline (always including start and end). */
export function checkpoints(points: readonly Point[], spacing = 12): Point[] {
  if (points.length <= 1) return [...points]
  const total = polylineLength(points)
  const n = Math.max(1, Math.round(total / spacing))
  const result: Point[] = [points[0]!]
  let target = total / n
  let walked = 0
  for (let i = 1; i < points.length && result.length < n; i++) {
    const a = points[i - 1]!
    const b = points[i]!
    const seg = distance(a, b)
    while (seg > 0 && walked + seg >= target && result.length < n) {
      const t = (target - walked) / seg
      result.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
      target += total / n
    }
    walked += seg
  }
  result.push(points[points.length - 1]!)
  return result
}

/** Shortest distance from a point to a polyline. */
export function distanceToPolyline(p: Point, points: readonly Point[]): number {
  if (points.length === 1) return distance(p, points[0]!)
  let best = Infinity
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!
    const b = points[i]!
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len2 = dx * dx + dy * dy
    const t =
      len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2))
    best = Math.min(best, distance(p, { x: a.x + dx * t, y: a.y + dy * t }))
  }
  return best
}

// --- Letters -------------------------------------------------------------------

function shift(segment: Segment, dx: number): Segment {
  if ('p' in segment) return { p: [segment.p[0] + dx, segment.p[1]] }
  if ('l' in segment) {
    const [x1, y1, x2, y2] = segment.l
    return { l: [x1 + dx, y1, x2 + dx, y2] }
  }
  if ('c' in segment) {
    const c = segment.c.map((v, i) => (i % 2 === 0 ? v + dx : v))
    return { c: c as [number, number, number, number, number, number, number, number] }
  }
  const [cx, cy, rx, ry, from, to] = segment.a
  return { a: [cx + dx, cy, rx, ry, from, to] }
}

/**
 * A word in connected handwriting: each small letter continues the main stroke of the
 * one before (its entry is moved to the height where the previous letter ended), so
 * the word is traced in one go. Dots and crosses (i, t, ä …) come after the word, as
 * children write them. Capitals stand on their own, with a small gap.
 */
function joined(glyphs: readonly Glyph[]): Glyph {
  const mains: Stroke[] = []
  const extras: Stroke[] = []
  let x = 0
  let prev: Glyph | undefined
  for (const g of glyphs) {
    const connect = prev?.aus !== undefined && g.ein !== undefined
    if (prev && !connect) x += LETTER_GAP
    g.strokes.forEach((stroke, i) => {
      const moved = stroke.map((seg) => shift(seg, x))
      if (i > 0 || g.ein === undefined) {
        // Capitals keep all their strokes; small letters only the extra ones here.
        if (g.ein === undefined) mains.push(moved)
        else extras.push(moved)
        return
      }
      const alt = connect && prev!.aus !== g.ein ? g.einAlt?.[String(prev!.aus)] : undefined
      if (alt && g.einSegs) {
        // Enter from the height where the previous letter ended, on a curve of its own.
        moved.splice(0, g.einSegs, ...alt.map((seg) => shift(seg, x)))
      } else if (connect && prev!.aus !== g.ein && moved[0] && 'l' in moved[0]) {
        const [x1, , x2, y2] = moved[0].l
        moved[0] = { l: [x1, prev!.aus!, x2, y2] }
      }
      if (connect && mains.length > 0) mains[mains.length - 1]!.push(...moved)
      else mains.push(moved)
    })
    x += g.w
    prev = g
  }
  // Slanted letters reach a little beyond their width: the word is as wide as its ink.
  const strokes = [...mains, ...extras]
  const right = Math.max(
    x,
    ...strokes.flatMap((st) => st.flatMap((seg) => segmentPoints(seg)).map((p) => p.x)),
  )
  return { w: Math.round(right), strokes }
}

/**
 * The glyph for a written unit, e.g. "M", "m", "Sch", "ei": multigraphs are composed
 * from their letters, side by side. Returns undefined if a letter has no template.
 */
export function glyphFor(script: Script, text: string): Glyph | undefined {
  const glyphs = [...text].map((ch) => script.glyphs[ch])
  if (glyphs.some((g) => !g)) return undefined
  if (script.verbunden) return joined(glyphs as Glyph[])
  const strokes: Stroke[] = []
  let x = 0
  for (const g of glyphs as Glyph[]) {
    strokes.push(...g.strokes.map((s) => s.map((seg) => shift(seg, x))))
    x += g.w + LETTER_GAP
  }
  return { w: x - LETTER_GAP, strokes }
}

/** Upper-case form of a grapheme as it is written at the start of a word ("sch" → "Sch"). */
export function upperForm(grapheme: string): string {
  return capitalize(grapheme)
}

/** All single letters a script must provide for the given graphemes. */
export function lettersNeeded(ids: readonly string[]): string[] {
  const chars = new Set<string>()
  for (const id of ids) {
    for (const form of [id, upperForm(id)]) for (const ch of form) chars.add(ch)
  }
  return [...chars]
}

/** Problems in a glyph: gaps inside a stroke or points outside the four lines. */
export function glyphProblems(glyph: Glyph, tolerance = 0.6, neigung = 0): string[] {
  // A slanted script may reach beyond the width above the base line.
  const overhang = neigung * (LINES.base - LINES.top + 25)
  const problems: string[] = []
  glyph.strokes.forEach((stroke, i) => {
    if (stroke.length === 0) problems.push(`Strich ${i + 1} ist leer`)
    for (let s = 1; s < stroke.length; s++) {
      const end = segmentPoints(stroke[s - 1]!).at(-1)!
      const start = segmentPoints(stroke[s]!)[0]!
      if (distance(end, start) > tolerance) {
        problems.push(`Strich ${i + 1}: Lücke zwischen Teil ${s} und ${s + 1}`)
      }
    }
    for (const p of strokePoints(stroke)) {
      if (
        p.y < -25 ||
        p.y > LINES.bottom + 5 ||
        p.x < -6 - neigung * (LINES.bottom - LINES.base) ||
        p.x > glyph.w + 6 + overhang
      ) {
        problems.push(`Strich ${i + 1}: Punkt (${p.x.toFixed(0)}, ${p.y.toFixed(0)}) außerhalb`)
        break
      }
    }
  })
  return problems
}

// --- Tracing -------------------------------------------------------------------

/** Base tolerance in template units (≈ 1/5 of the x-height); scaled by the setting. */
export const BASE_TOLERANCE = 11

export interface TraceStroke {
  points: Point[]
  checkpoints: Point[]
  isDot: boolean
}

export function prepareStrokes(glyph: Glyph): TraceStroke[] {
  return glyph.strokes.map((stroke) => {
    const points = strokePoints(stroke)
    const isDot = stroke.length === 1 && 'p' in stroke[0]!
    return { points, checkpoints: isDot ? points : checkpoints(points), isDot }
  })
}

export type TraceResult = 'continue' | 'off-path' | 'done'

/**
 * Follows one stroke: the finger must start near the start point, stay near the
 * line and pass all checkpoints in order. Going backwards does not count.
 */
export class StrokeTracer {
  private next = 1
  readonly trail: Point[] = []

  constructor(
    readonly stroke: TraceStroke,
    readonly tolerance: number,
  ) {}

  /** Finger down. False if it is not near the start point. */
  start(p: Point): boolean {
    const first = this.stroke.checkpoints[0]!
    const ok = distance(p, first) <= this.tolerance * 1.6
    if (ok) {
      this.trail.length = 0
      this.trail.push(p)
      this.next = 1
    }
    return ok
  }

  move(p: Point): TraceResult {
    this.trail.push(p)
    if (this.stroke.isDot) return 'done'
    if (distanceToPolyline(p, this.stroke.points) > this.tolerance * 1.8) return 'off-path'
    const cps = this.stroke.checkpoints
    // Advance over every checkpoint the finger is close to (fast fingers skip samples).
    while (this.next < cps.length && distance(p, cps[this.next]!) <= this.tolerance) this.next++
    return this.next >= cps.length ? 'done' : 'continue'
  }

  /** Finger up: done only if every checkpoint was reached. */
  end(): boolean {
    return this.stroke.isDot ? this.trail.length > 0 : this.next >= this.stroke.checkpoints.length
  }

  get progress(): number {
    return this.stroke.isDot ? 0 : (this.next - 1) / Math.max(1, this.stroke.checkpoints.length - 1)
  }
}
