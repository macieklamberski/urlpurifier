import { describe, expect, it } from 'bun:test'
import { unwrapPikabu } from './pikabu.js'

describe('unwrapPikabu', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://pikabu.ru/story/radarnf_podskazhet_i_pomozhet_v_dele_okazaniya_pervoy_medpomoshchi_13554643?u=https%3A%2F%2Fappgallery.huawei.ru%2Fapp%2FC109424409&t=AppStore&h=996e9006a0aeea9a61e43940d73c8914033733cc',
    )
    const expected = 'https://appgallery.huawei.ru/app/C109424409'

    expect(unwrapPikabu(value)).toBe(expected)
  })

  it('should keep the ad marker of the target', () => {
    const value = new URL(
      'https://pikabu.ru/story/bambu_lab_2026_p2s_a1_mini_x2d_ili_gigantskiy_a2l_chestnyiy_razbor_chetyirekh_putey_v_yekosistemu_14246958?u=https%3A%2F%2Fali.click%2F1aiej18%3Ferid%3D2SDnjcU6x5H&t=A2L.&h=5a1063bd06c7cb7e591e5fc549c799e2f648b042',
    )
    const expected = 'https://ali.click/1aiej18?erid=2SDnjcU6x5H'

    expect(unwrapPikabu(value)).toBe(expected)
  })

  it('should return undefined for a story without a target', () => {
    const value = new URL('https://pikabu.ru/story/novaya_yeksperimentalnaya_pesnya_12413656')

    expect(unwrapPikabu(value)).toBeUndefined()
  })

  it('should return undefined for a path below a story', () => {
    const value = new URL(
      'https://pikabu.ru/story/novaya_yeksperimentalnaya_pesnya_12413656/extra?u=https%3A%2F%2Fband.link%2Fzombietok',
    )

    expect(unwrapPikabu(value)).toBeUndefined()
  })

  it('should return undefined for a path before a story', () => {
    const value = new URL(
      'https://pikabu.ru/x/story/novaya_yeksperimentalnaya_pesnya_12413656?u=https%3A%2F%2Fband.link%2Fzombietok',
    )

    expect(unwrapPikabu(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL(
      'https://example.com/story/novaya_yeksperimentalnaya_pesnya_12413656?u=https%3A%2F%2Fband.link%2Fzombietok',
    )

    expect(unwrapPikabu(value)).toBeUndefined()
  })
})
