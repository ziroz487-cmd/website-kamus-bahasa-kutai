
import { describe, it, expect, beforeAll } from 'vitest'
import { createTranslator, type DictionaryEntry } from './translator'

type ApiEntry = {
  id: string | number
  kata: string
  arti: string
  catatan?: string
  contoh?: string
}

describe('Pengujian Translator Kamus Kutai', () => {
  let entries: DictionaryEntry[] = []
  let translator: ReturnType<typeof createTranslator>

  beforeAll(async () => {
    const response = await fetch(
      'http://127.0.0.1:8000/api/kamus'
    )

    expect(response.ok).toBe(true)

    const result: ApiEntry[] = await response.json()

    entries = result
      .filter(item => item.kata && item.arti)
      .map(item => ({
        indonesia: item.arti,
        kutai: item.kata,
        keterangan: item.catatan,
        contoh: item.contoh,
      }))

    translator = createTranslator(entries)
  })

  it('harus memiliki 585 data kamus', () => {
    expect(entries.length).toBe(585)
  })

  it('tidak boleh memiliki data kata atau arti kosong', () => {
    expect(
      entries.every(item => item.indonesia && item.kutai)
    ).toBe(true)
  })

  it('harus bisa menerjemahkan Indonesia ke Kutai', () => {
    for (const entry of entries) {
      const result = translator.translate(
        entry.indonesia,
        'id',
        'kutai'
      )

      expect(result.status).toBe('ok')
    }
  })

  it('harus bisa menerjemahkan Kutai ke Indonesia', () => {
    for (const entry of entries) {
      const result = translator.translate(
        entry.kutai,
        'kutai',
        'id'
      )

      expect(result.status).toBe('ok')
    }
  })
})
