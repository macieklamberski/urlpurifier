import { describe, expect, it } from 'bun:test'
import { unwrapArtsyImage } from './artsyImage.js'

describe('unwrapArtsyImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://d7hftxdivxxvm.cloudfront.net/?resize_to=fit&width=800&height=567&quality=80&src=https%3A%2F%2Fd32dm0rphc51dk.cloudfront.net%2FCp-v1KDMuSJEOVgR-EQO0g%2Fnormalized.jpg',
    )
    const expected = 'https://d32dm0rphc51dk.cloudfront.net/Cp-v1KDMuSJEOVgR-EQO0g/normalized.jpg'

    expect(unwrapArtsyImage(value)).toBe(expected)
  })

  it('should keep an escape inside the source', () => {
    const value = new URL(
      'https://d7hftxdivxxvm.cloudfront.net/?resize_to=width&src=https%3A%2F%2Fartsy-media-uploads.s3.amazonaws.com%2FjfPR--izfuwcx-y56shj-w%252F10067%2BMonet%252C%2BMeules.jpg&width=1200&quality=80',
    )
    const expected =
      'https://artsy-media-uploads.s3.amazonaws.com/jfPR--izfuwcx-y56shj-w%2F10067+Monet%2C+Meules.jpg'

    expect(unwrapArtsyImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://d7hftxdivxxvm.cloudfront.net/?resize_to=fit&width=800&height=567&quality=80&src=https%3A%2F%2Fd32dm0rphc51dk.cloudfront.net%2FCp-v1KDMuSJEOVgR-EQO0g%2Fnormalized.jpg#top',
    )
    const expected = 'https://d32dm0rphc51dk.cloudfront.net/Cp-v1KDMuSJEOVgR-EQO0g/normalized.jpg'

    expect(unwrapArtsyImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://d7hftxdivxxvm.cloudfront.net/?resize_to=fit&width=800')

    expect(unwrapArtsyImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://d7hftxdivxxvm.cloudfront.net/other?src=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapArtsyImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL(
      'https://d32dm0rphc51dk.cloudfront.net/?resize_to=fit&src=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapArtsyImage(value)).toBeUndefined()
  })
})
