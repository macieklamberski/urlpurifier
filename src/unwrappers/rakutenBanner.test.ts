import { describe, expect, it } from 'bun:test'
import { unwrapRakutenBanner } from './rakutenBanner.js'

describe('unwrapRakutenBanner', () => {
  it('should extract the image', () => {
    const value = new URL(
      'https://hbb.afl.rakuten.co.jp/hgb/289e9f9e.7343d86d.289e9f9f.a21ac719/?me_id=1213310&item_id=18868921&pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Fbook%2Fcabinet%2F2374%2F9784478102374.jpg%3F_ex%3D240x240&s=240x240&t=pict',
    )
    const expected =
      'https://thumbnail.image.rakuten.co.jp/@0_mall/book/cabinet/2374/9784478102374.jpg?_ex=240x240'

    expect(unwrapRakutenBanner(value)).toBe(expected)
  })

  it('should extract the image and not the one for phones on a link without ids', () => {
    const value = new URL(
      'http://hbb.afl.rakuten.co.jp/hgb/?pc=http%3a%2f%2fthumbnail.image.rakuten.co.jp%2f%400_mall%2fkarintou10%2fcabinet%2fwanpitw%2ftw101.jpg%3f_ex%3d128x128&m=http%3a%2f%2fthumbnail.image.rakuten.co.jp%2f%400_mall%2fkarintou10%2fcabinet%2fwanpitw%2ftw101.jpg%3f_ex%3d80x80',
    )
    const expected =
      'http://thumbnail.image.rakuten.co.jp/@0_mall/karintou10/cabinet/wanpitw/tw101.jpg?_ex=128x128'

    expect(unwrapRakutenBanner(value)).toBe(expected)
  })

  it('should extract the image on a link whose ids are not hex', () => {
    const value = new URL(
      'https://hbb.afl.rakuten.co.jp/hgb/g00rm0u3.2bo11c45.g00rm0u3.2bo12179/?pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Fbook%2Fcabinet%2F2374%2F9784478102374.jpg%3F_ex%3D240x240',
    )
    const expected =
      'https://thumbnail.image.rakuten.co.jp/@0_mall/book/cabinet/2374/9784478102374.jpg?_ex=240x240'

    expect(unwrapRakutenBanner(value)).toBe(expected)
  })

  it('should return undefined for the click link of the same ad', () => {
    const value = new URL(
      'https://hb.afl.rakuten.co.jp/hgc/289e9f9e.7343d86d.289e9f9f.a21ac719/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Fbook%2F15716829%2F',
    )

    expect(unwrapRakutenBanner(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://hbb.afl.rakuten.co.jp/hsb/289e9f9e.7343d86d.289e9f9f.a21ac719/?pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Fbook%2Fcabinet%2F2374%2F9784478102374.jpg%3F_ex%3D240x240',
    )

    expect(unwrapRakutenBanner(value)).toBeUndefined()
  })

  it('should return undefined for a path that only ends in the banner path', () => {
    const value = new URL(
      'https://hbb.afl.rakuten.co.jp/x/hgb/289e9f9e.7343d86d/?pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Fbook%2Fcabinet%2F2374%2F9784478102374.jpg%3F_ex%3D240x240',
    )

    expect(unwrapRakutenBanner(value)).toBeUndefined()
  })

  it('should return undefined for a path past the ids', () => {
    const value = new URL(
      'https://hbb.afl.rakuten.co.jp/hgb/289e9f9e.7343d86d/extra/?pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Fbook%2Fcabinet%2F2374%2F9784478102374.jpg%3F_ex%3D240x240',
    )

    expect(unwrapRakutenBanner(value)).toBeUndefined()
  })
})
