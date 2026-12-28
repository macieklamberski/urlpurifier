import { describe, expect, it } from 'bun:test'
import { unwrapSteemitImage } from './steemitImage.js'

describe('unwrapSteemitImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://steemitimages.com/640x0/https://cdn.steemitimages.com/DQmWnDbVGMi2akgXikA3q2WH7REMbQuf7kkTHxmnX3o4e5P/fbunpub.png',
    )
    const expected =
      'https://cdn.steemitimages.com/DQmWnDbVGMi2akgXikA3q2WH7REMbQuf7kkTHxmnX3o4e5P/fbunpub.png'

    expect(unwrapSteemitImage(value)).toBe(expected)
  })

  it('should extract the source on a subdomain', () => {
    const value = new URL(
      'https://img2.steemitimages.com/400x400/https://cdn.steemitimages.com/DQmeTSoybMnZ5L5x7kT3dvy5ustvX2HFc3Yfa8mKrcCAMZH/photo.jpg',
    )
    const expected =
      'https://cdn.steemitimages.com/DQmeTSoybMnZ5L5x7kT3dvy5ustvX2HFc3Yfa8mKrcCAMZH/photo.jpg'

    expect(unwrapSteemitImage(value)).toBe(expected)
  })

  it('should extract the source on the Hive host', () => {
    const value = new URL('https://images.hive.blog/768x0/https://i.postimg.cc/NfCgjf1Q/5.png')
    const expected = 'https://i.postimg.cc/NfCgjf1Q/5.png'

    expect(unwrapSteemitImage(value)).toBe(expected)
  })

  it('should extract the source after a double slash', () => {
    const value = new URL('https://steemitimages.com/0x0//https://i.postimg.cc/NfCgjf1Q/5.png')
    const expected = 'https://i.postimg.cc/NfCgjf1Q/5.png'

    expect(unwrapSteemitImage(value)).toBe(expected)
  })

  it('should keep the query of the source', () => {
    const value = new URL(
      'https://images.hive.blog/0x0/https://images.pexels.com/photos/994164/pexels-photo-994164.jpeg?auto=compress&cs=tinysrgb&w=1260',
    )
    const expected =
      'https://images.pexels.com/photos/994164/pexels-photo-994164.jpeg?auto=compress&cs=tinysrgb&w=1260'

    expect(unwrapSteemitImage(value)).toBe(expected)
  })

  it('should return undefined for an uploaded image', () => {
    const value = new URL(
      'https://steemitimages.com/DQmacnC5qY9vGRFBUJ1xfXxhtoCui7jxRnwMMc1WeodV1mS/linha_38.gif',
    )

    expect(unwrapSteemitImage(value)).toBeUndefined()
  })

  it('should return undefined for a resized uploaded image', () => {
    const value = new URL(
      'https://steemitimages.com/640x0/DQmacnC5qY9vGRFBUJ1xfXxhtoCui7jxRnwMMc1WeodV1mS/linha_38.gif',
    )

    expect(unwrapSteemitImage(value)).toBeUndefined()
  })
})
