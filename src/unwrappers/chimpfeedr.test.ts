import { describe, expect, it } from 'bun:test'
import { unwrapChimpfeedr } from './chimpfeedr.js'

describe('unwrapChimpfeedr', () => {
  it('should extract the source', () => {
    const value = new URL(
      'http://chimpfeedr.com/img/?url=https%3A%2F%2Fexample.com%2Fwp-content%2Fuploads%2F2014%2F12%2Fimage_13_large.jpg&width=540&mix=d5c7c-RK-GC',
    )
    const expected = 'https://example.com/wp-content/uploads/2014/12/image_13_large.jpg'

    expect(unwrapChimpfeedr(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL('http://chimpfeedr.com/mix/?url=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapChimpfeedr(value)).toBeUndefined()
  })

  it('should return undefined for a path past the image path', () => {
    const value = new URL(
      'http://chimpfeedr.com/img/extra?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapChimpfeedr(value)).toBeUndefined()
  })

  it('should return undefined for a path that only ends in the image path', () => {
    const value = new URL('http://chimpfeedr.com/x/img/?url=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapChimpfeedr(value)).toBeUndefined()
  })
})
