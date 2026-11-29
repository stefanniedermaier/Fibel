/**
 * R3-10 "Überschlag" (Mathematik 3/4, 1.2: "überprüfen Ergebnisse durch Überschlag"):
 * - 'ungefaehr': 398 + 207 is about …? (round to hundreds)
 * - 'pruefen': 398 + 207 = 905 – can that be right?
 */
import { numberWord } from '@/core/numbers'
import { randomInt, shuffle } from '@/core/random'
import type { ExerciseModule } from '../../types'
import type { WahlData } from '@/exercises/schreiben/schreibung/WahlTask.vue'
import { itemPart } from '../shared'
import { lazy } from '../../lazy'

const WahlTask = lazy(() => import('@/exercises/schreiben/schreibung/WahlTask.vue'))

export interface UeberschlagParams {
  mode: 'ungefaehr' | 'pruefen'
  /** Grade 4: round to full thousands (numbers up to 100 000). */
  tausend?: boolean
}

export const ueberschlag: ExerciseModule<UeberschlagParams, WahlData> = {
  id: 'rechnen.ueberschlag',
  topic: 'rechnen',

  items(_ctx, params) {
    return ['+a', '+b', '+c', '-a', '-b', '-c'].map((k) => `rechnen.ueberschlag:${params.mode}${k}`)
  },

  generate(_ctx, params, itemKey, rng) {
    const plus = itemPart(itemKey).includes('+')
    const f = params.tausend ? 10 : 1
    const round100 = (n: number) => Math.round(n / (100 * f)) * 100 * f
    // Numbers near a hundred (a thousand), so rounding is easy: 398, 207, 612 …
    const near = () =>
      randomInt(rng, 1, 8) * 100 * f +
      (rng() < 0.5 ? randomInt(rng, 1, 15 * f) : -randomInt(rng, 1, 15 * f))
    const word = (n: number) => (n > 1000 ? String(n) : numberWord(n))
    let a = near()
    let b = near()
    if (plus) while (a + b > 1000 * f) b = near()
    else {
      if (a < b) [a, b] = [b, a]
      // Different hundreds, so the estimate is not zero.
      while (round100(a) <= round100(b)) {
        a = near()
        b = near()
        if (a < b) [a, b] = [b, a]
      }
    }
    const exact = plus ? a + b : a - b
    const estimate = plus ? round100(a) + round100(b) : round100(a) - round100(b)
    const task = `${a} ${plus ? '+' : '−'} ${b}`
    const how = `${round100(a)} ${plus ? '+' : '−'} ${round100(b)} = ${estimate}`
    if (params.mode === 'ungefaehr') {
      const wrong = [estimate + 100 * f, estimate - 100 * f, estimate + 200 * f]
        .filter((x) => x >= 0)
        .slice(0, 2)
      return {
        instruction: `Überschlage: Wie viel ist ${word(a)} ${plus ? 'plus' : 'minus'} ${word(b)} ungefähr?`,
        caption: `${task} ist ungefähr …`,
        hint: `Runde beide Zahlen auf volle ${f > 1 ? 'Tausender' : 'Hunderter'}.`,
        solution: `Ungefähr ${estimate}: ${how}. Genau sind es ${exact}.`,
        data: {
          prompt: `${task} ≈ ?`,
          correctKey: String(estimate),
          choices: shuffle([estimate, ...wrong], rng).map((x) => ({
            key: String(x),
            label: String(x),
          })),
        },
      }
    }
    // Plausible: the exact result. Not plausible: off by about a hundred or more.
    const right = rng() < 0.5
    const off = randomInt(rng, 2, 4) * 100 * f
    const shown = right ? exact : exact - off >= 0 && rng() < 0.5 ? exact - off : exact + off
    return {
      instruction: `${task} = ${shown}. Kann das stimmen? Mach einen Überschlag.`,
      caption: 'Kann das stimmen?',
      hint: `Runde beide Zahlen auf volle ${f > 1 ? 'Tausender' : 'Hunderter'} und rechne.`,
      solution: right
        ? `Das kann stimmen: ${how}.`
        : `Das kann nicht stimmen: ${how}. Genau sind es ${exact}.`,
      data: {
        prompt: `${task} = ${shown}`,
        correctKey: right ? 'ja' : 'nein',
        choices: [
          { key: 'ja', label: '👍 kann stimmen' },
          { key: 'nein', label: '👎 kann nicht stimmen' },
        ],
      },
    }
  },

  component: WahlTask,
}
