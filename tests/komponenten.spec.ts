import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import BildWahlTask from '@/components/BildWahlTask.vue'
import ChoiceButtons from '@/components/ChoiceButtons.vue'
import RechnungWaehlen from '@/components/RechnungWaehlen.vue'
import { resolveDefaults } from '@/core/content'
import { createRng } from '@/core/random'
import NetzTask from '@/exercises/formen/netz/NetzTask.vue'
import { netz } from '@/exercises/formen/netz'
import { malGeteilt } from '@/exercises/rechnen/schriftlich/malgeteilt'
import ZiffernTask from '@/exercises/rechnen/schriftlich/ZiffernTask.vue'
import { useAppStore } from '@/stores/app'

const ctx = { land: 'DE-BY', grade: 4, settings: resolveDefaults('DE-BY', 4) }
const state = { revealed: false, locked: false }

afterEach(() => {
  document.body.innerHTML = ''
})

describe('ChoiceButtons', () => {
  const options = [
    { key: 'a', label: 'Apfel' },
    { key: 'b', label: '' },
  ]
  const choices = (prefix?: string) =>
    mount(ChoiceButtons, {
      props: { options, correctKey: 'a', ...state, labelPrefix: prefix },
      slots: {
        default: ({ option }: { option: { key: string } }) =>
          h('span', (option as { key: string; label?: string }).label),
      },
    })

  it('gibt nur Knöpfen ohne Text einen neutralen Namen', async () => {
    const w = choices('Bild')
    await w.vm.$nextTick()
    const buttons = w.findAll('button')
    expect(buttons[0]!.attributes('aria-label')).toBeUndefined()
    expect(buttons[1]!.attributes('aria-label')).toBe('Bild 2')
  })

  it('meldet falsch, sperrt den Knopf und meldet dann richtig', async () => {
    const w = choices()
    await w.findAll('button')[1]!.trigger('click')
    expect(w.findAll('button')[1]!.attributes('disabled')).toBeDefined()
    await w.findAll('button')[0]!.trigger('click')
    expect(w.emitted('answer')).toEqual([[false], [true]])
    // Solved: further taps do nothing.
    await w.findAll('button')[0]!.trigger('click')
    expect(w.emitted('answer')).toHaveLength(2)
  })
})

describe('BildWahlTask', () => {
  const choices = [
    { key: 'a', image: '1F34E' },
    { key: 'b', image: '1F34C' },
  ]

  it('zeigt zwei Bilder mit Plus', () => {
    const w = mount(BildWahlTask, {
      props: { data: { prompt: ['1F328', '1F468'], correctKey: 'a', choices }, ...state },
    })
    expect(w.find('.prompt.parts').exists()).toBe(true)
    expect(w.find('.plus').text()).toBe('+')
  })

  it('zeigt ein englisches Wort mit Sprachangabe', () => {
    const w = mount(BildWahlTask, {
      props: {
        data: { prompt: { text: 'apple' }, correctKey: 'a', choices, lang: 'en' },
        ...state,
      },
    })
    expect(w.get('.word').text()).toBe('apple')
    expect(w.get('.word').attributes('lang')).toBe('en')
    expect(w.find('.prompt.parts').exists()).toBe(false)
  })

  it('zeigt Antworten ohne Bild groß', () => {
    const w = mount(BildWahlTask, {
      props: {
        data: {
          correctKey: '8',
          choices: [
            { key: '6', label: '6' },
            { key: '8', label: '8' },
          ],
        },
        ...state,
      },
    })
    expect(w.findAll('.label.big')).toHaveLength(2)
    expect(w.find('.prompt').exists()).toBe(false)
  })
})

describe('RechnungWaehlen', () => {
  const choices = [
    { key: '3 + 4', label: '3 + 4' },
    { key: '4 − 3', label: '4 − 3' },
  ]

  it('erst die Rechnung, dann das Ergebnis', async () => {
    const w = mount(RechnungWaehlen, {
      props: { choices, correctKey: '3 + 4', result: 7, ...state },
    })
    await w.findAll('button')[0]!.trigger('click')
    expect(w.emitted('answer')).toBeUndefined()
    expect(w.get('.equation').text()).toContain('3 + 4 =')
    await w.get('input').setValue('7')
    await w.get('form').trigger('submit')
    expect(w.emitted('answer')).toEqual([[true]])
  })

  it('ohne Ergebnis zählt die Wahl allein', async () => {
    const w = mount(RechnungWaehlen, { props: { choices, correctKey: '3 + 4', ...state } })
    await w.findAll('button')[1]!.trigger('click')
    expect(w.emitted('answer')).toEqual([[false]])
    expect(w.find('.equation').exists()).toBe(false)
  })
})

describe('Schriftlich rechnen: Ziffer für Ziffer', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('nimmt richtige Ziffern an und erklärt eine falsche', async () => {
    const [item] = malGeteilt.items(ctx, { art: 'mal1' })
    const task = malGeteilt.generate(ctx, { art: 'mal1' }, item!, createRng(3))
    const say = vi.spyOn(useAppStore(), 'say').mockResolvedValue()
    const w = mount(ZiffernTask, { props: { data: task.data, ...state } })
    const key = (d: number) => w.findAll('.key').find((k) => k.text() === String(d))!
    const [first] = task.data.steps
    await key((first!.digit + 1) % 10).trigger('click')
    expect(w.emitted('answer')).toEqual([[false]])
    expect(say).toHaveBeenCalledWith(first!.explanation)
    expect(w.get('.explanation').text()).toBe(first!.explanation)
    for (const step of task.data.steps) await key(step.digit).trigger('click')
    expect(w.emitted('answer')).toEqual([[false], [true]])
    expect(w.find('.explanation').exists()).toBe(false)
  })
})

describe('Netz: gegenüberliegende Fläche', () => {
  it('lässt sich mit der Tastatur bedienen', async () => {
    const [item] = netz.items(ctx, { mode: 'gegenueber' })
    const task = netz.generate(ctx, { mode: 'gegenueber' }, item!, createRng(1))
    const w = mount(NetzTask, { props: { data: task.data, ...state } })
    expect(w.get('svg').attributes('role')).toBe('group')
    const squares = w.findAll('rect[role="button"]')
    expect(squares.length).toBe(5)
    for (const sq of squares) expect(sq.attributes('tabindex')).toBe('0')
    await squares[0]!.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('answer')).toHaveLength(1)
  })
})
