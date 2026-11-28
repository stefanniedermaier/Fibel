import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { createProfile, expectAccessible, watchErrors } from './helpers'

interface Entry {
  grade: number
  topic: string
  category: string
}
const catalog = JSON.parse(
  readFileSync(new URL('../src/data/basis/catalog.json', import.meta.url), 'utf8'),
) as Entry[]

// Grades 2–4: every category starts without errors, and its first task is barrier-free.
for (const grade of [2, 3, 4]) {
  test(`Klasse ${grade}: jede Kategorie startet fehlerfrei und barrierearm`, async ({ page }) => {
    test.setTimeout(240_000)
    const errors = watchErrors(page)
    await createProfile(page, 'Testkind', grade)
    const paths = [
      ...new Set(catalog.filter((e) => e.grade === grade).map((e) => `${e.topic}/${e.category}`)),
    ]
    for (const path of paths) {
      await page.goto('./#/')
      await page.goto(`./#/einheit/${grade}/${path}`)
      await expect(page.getByRole('button', { name: 'Nochmal vorlesen' }), path).toBeVisible()
      await expectAccessible(page, path)
    }
    expect(errors).toEqual([])
  })
}
