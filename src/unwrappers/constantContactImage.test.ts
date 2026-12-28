import { describe, expect, it } from 'bun:test'
import { unwrapConstantContactImage } from './constantContactImage.js'

describe('unwrapConstantContactImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://web-extract.constantcontact.com/v1/thumbnail?url=https://i.ytimg.com/vi/ObsRRUDplI4/hqdefault.jpg',
    )
    const expected = 'https://i.ytimg.com/vi/ObsRRUDplI4/hqdefault.jpg'

    expect(unwrapConstantContactImage(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://web-extract.constantcontact.com/v1/metadata?url=https://i.ytimg.com/vi/ObsRRUDplI4/hqdefault.jpg',
    )

    expect(unwrapConstantContactImage(value)).toBeUndefined()
  })
})
