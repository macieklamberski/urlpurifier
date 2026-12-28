import { describe, expect, it } from 'bun:test'
import { unwrapWashingtonPostImage } from './washingtonPostImage.js'

describe('unwrapWashingtonPostImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://img.washingtonpost.com/wp-apps/imrs.php?src=https://img.washingtonpost.com/blogs/early-lead/files/2016/10/khloelebron1029.jpg&w=480',
    )
    const expected =
      'https://img.washingtonpost.com/blogs/early-lead/files/2016/10/khloelebron1029.jpg'

    expect(unwrapWashingtonPostImage(value)).toBe(expected)
  })

  it('should extract the source on the www host', () => {
    const value = new URL(
      'https://www.washingtonpost.com/wp-apps/imrs.php?src=https://arc-anglerfish-washpost-prod-washpost.s3.amazonaws.com/public/2OTSTWO26VGR5ADELGTJZWL234.jpg&w=440',
    )
    const expected =
      'https://arc-anglerfish-washpost-prod-washpost.s3.amazonaws.com/public/2OTSTWO26VGR5ADELGTJZWL234.jpg'

    expect(unwrapWashingtonPostImage(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://www.washingtonpost.com/wp-apps/print.php?src=https://img.washingtonpost.com/blogs/early-lead/files/2016/10/khloelebron1029.jpg',
    )

    expect(unwrapWashingtonPostImage(value)).toBeUndefined()
  })
})
