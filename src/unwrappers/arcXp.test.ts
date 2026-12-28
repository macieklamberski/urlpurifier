import { describe, expect, it } from 'bun:test'
import { unwrapArcXp } from './arcXp.js'

describe('unwrapArcXp', () => {
  it('should extract an encoded source', () => {
    const value = new URL(
      'https://www.example.com/resizer/v2/https%3A%2F%2Fcloudfront-us-east-1.images.arcpublishing.com%2Fexample%2FA2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg?auth=0123456789abcdef&width=768&height=432&smart=true',
    )
    const expected =
      'https://cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg'

    expect(unwrapArcXp(value)).toBe(expected)
  })

  it('should extract a source that is not encoded', () => {
    const value = new URL(
      'https://www.example.com/resizer/v2/https://cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg?auth=0123456789abcdef&width=768',
    )
    const expected =
      'https://cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg'

    expect(unwrapArcXp(value)).toBe(expected)
  })

  it('should extract the source after a doubled slash', () => {
    const value = new URL(
      'https://www.example.com/resizer/v2//https%3A%2F%2Fcloudfront-us-east-1.images.arcpublishing.com%2Fexample%2FA2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg?auth=0123456789abcdef',
    )
    const expected =
      'https://cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg'

    expect(unwrapArcXp(value)).toBe(expected)
  })

  it('should extract a source that drops its scheme after a signature', () => {
    const value = new URL(
      'https://www.example.com/resizer/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/1200x630/filters:format(jpg):quality(70)/cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg',
    )
    const expected =
      'cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg'

    expect(unwrapArcXp(value)).toBe(expected)
  })

  it('should extract the source after a signature with an encoded end', () => {
    const value = new URL(
      'https://www.example.com/resizer/RBcVQ65aBcDeFgHiJkLmNoPqRsT%3D/640x360/smart/cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg',
    )
    const expected =
      'cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg'

    expect(unwrapArcXp(value)).toBe(expected)
  })

  it('should extract the source after a version and a signature', () => {
    const value = new URL(
      'https://www.example.com/resizer/v2/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg',
    )
    const expected =
      'cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg'

    expect(unwrapArcXp(value)).toBe(expected)
  })

  it('should extract the source on the newer path', () => {
    const value = new URL(
      'https://www.example.com/new-resizer/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/420x280/filters:format(webp):quality(85)/cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg',
    )
    const expected =
      'cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg'

    expect(unwrapArcXp(value)).toBe(expected)
  })

  it('should return undefined for a picture named by its id alone', () => {
    const value = new URL(
      'https://www.example.com/resizer/v2/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg?auth=0123456789abcdef&width=768',
    )

    expect(unwrapArcXp(value)).toBeUndefined()
  })

  it('should return undefined for a source on a host that is closed', () => {
    const value = new URL(
      'https://www.example.com/resizer/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/800x0/www.trbimg.com/img-5c6342a3/turbine/photo-snap-image',
    )

    expect(unwrapArcXp(value)).toBeUndefined()
  })

  it('should return undefined for a picture with a watermark', () => {
    const value = new URL(
      'https://www.example.com/resizer/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/800x0/filters:watermark(logo.png,10,10,50)/cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg',
    )

    expect(unwrapArcXp(value)).toBeUndefined()
  })

  it('should return undefined for a source on a host with no public address', () => {
    const value = new URL(
      'https://www.example.com/resizer/v2/https%3A%2F%2Flocalhost%2Fphoto.jpg?auth=0123456789abcdef',
    )

    expect(unwrapArcXp(value)).toBeUndefined()
  })

  it('should return undefined for the resizer of another service', () => {
    const value = new URL(
      'https://www.example.com/resizer/resizer.php?imagen=https://example.org/photo.jpg&nuevoancho=644',
    )

    expect(unwrapArcXp(value)).toBeUndefined()
  })

  it('should return undefined for a page under the same path', () => {
    const value = new URL('https://www.example.com/resizer/smart/example.org/photo.jpg')

    expect(unwrapArcXp(value)).toBeUndefined()
  })

  it('should return undefined for the path further down', () => {
    const value = new URL(
      'https://www.example.com/blog/resizer/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/800x0/cloudfront-us-east-1.images.arcpublishing.com/example/A2RZVQAYAVBDHBUSKCDY5FFF3Y.jpg',
    )

    expect(unwrapArcXp(value)).toBeUndefined()
  })
})
