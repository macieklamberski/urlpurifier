import { describe, expect, it } from 'bun:test'
import { unwrapYoutubeEmbed } from './youtubeEmbed.js'

describe('unwrapYoutubeEmbed', () => {
  it('should extract a short link', () => {
    const value = new URL('https://www.youtube.com/embed/https://youtu.be/E0kcLClTL4w?rel=0')
    const expected = 'https://youtu.be/E0kcLClTL4w?rel=0'

    expect(unwrapYoutubeEmbed(value)).toBe(expected)
  })

  it('should extract a watch page and keep its query', () => {
    const value = new URL(
      'http://www.youtube.com/embed/http://www.youtube.com/watch?feature=player_embedded&v=Y_BcPflOAQc',
    )
    const expected = 'http://www.youtube.com/watch?feature=player_embedded&v=Y_BcPflOAQc'

    expect(unwrapYoutubeEmbed(value)).toBe(expected)
  })

  it('should extract a player address', () => {
    const value = new URL(
      'https://www.youtube.com/embed/https://www.youtube.com/embed/Ji1XFQa2Bhs?version=3&rel=1',
    )
    const expected = 'https://www.youtube.com/embed/Ji1XFQa2Bhs?version=3&rel=1'

    expect(unwrapYoutubeEmbed(value)).toBe(expected)
  })

  it('should extract a target behind the /v/ path', () => {
    const value = new URL('https://www.youtube.com/v/http://youtu.be/Kv9sYE6DzMw')
    const expected = 'http://youtu.be/Kv9sYE6DzMw'

    expect(unwrapYoutubeEmbed(value)).toBe(expected)
  })

  it('should extract a target from the cookieless player', () => {
    const value = new URL(
      'https://www.youtube-nocookie.com/embed/https://youtube.com/shorts/1y81fKx3cFg?feature=share',
    )
    const expected = 'https://youtube.com/shorts/1y81fKx3cFg?feature=share'

    expect(unwrapYoutubeEmbed(value)).toBe(expected)
  })

  it('should extract a cookieless player address', () => {
    const value = new URL(
      'https://www.youtube.com/embed/https://www.youtube-nocookie.com/embed/kckIAlxajyc',
    )
    const expected = 'https://www.youtube-nocookie.com/embed/kckIAlxajyc'

    expect(unwrapYoutubeEmbed(value)).toBe(expected)
  })

  it('should extract a target without a scheme', () => {
    const value = new URL('https://www.youtube.com/embed/www.youtube.com/v/3NN7UGWYmBY')
    const expected = 'www.youtube.com/v/3NN7UGWYmBY'

    expect(unwrapYoutubeEmbed(value)).toBe(expected)
  })

  it('should extract a percent-encoded target', () => {
    const value = new URL(
      'https://www.youtube.com/embed/https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DeJX29iaqWYA?rel=0',
    )
    const expected = 'https://www.youtube.com/watch?v=eJX29iaqWYA'

    expect(unwrapYoutubeEmbed(value)).toBe(expected)
  })

  it('should return undefined for a video id', () => {
    const value = new URL('https://www.youtube.com/embed/E0kcLClTL4w?rel=0')

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })

  it('should return undefined for a playlist player', () => {
    const value = new URL(
      'https://www.youtube.com/embed/videoseries?list=PLP2wHOv06b-6V8gbzxHIDH5CXifmgz6iR',
    )

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })

  it('should return undefined for an empty player path', () => {
    const value = new URL('https://www.youtube.com/embed/')

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })

  it('should return undefined for a thumbnail address', () => {
    const value = new URL('https://www.youtube.com/embed/https://i.ytimg.com/vi/bRA832UQ4T0')

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })

  it('should return undefined for a thumbnail address on a YouTube subdomain', () => {
    const value = new URL(
      'https://www.youtube.com/embed/https://img.youtube.com/vi/E0kcLClTL4w/0.jpg',
    )

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })

  it('should return undefined for an address of another site', () => {
    const value = new URL('https://www.youtube.com/embed/https://example.com/watch?v=E0kcLClTL4w')

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })

  it('should return undefined for a lookalike of a YouTube host', () => {
    const value = new URL(
      'https://www.youtube.com/embed/https://exampleyoutube.com/watch?v=E0kcLClTL4w',
    )

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })

  it('should return undefined for an address behind another path', () => {
    const value = new URL('https://www.youtube.com/watch/https://youtu.be/E0kcLClTL4w')

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })

  it('should return undefined for an address behind a longer path', () => {
    const value = new URL('https://www.youtube.com/a/embed/https://youtu.be/E0kcLClTL4w')

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL('https://example.com/embed/https://youtu.be/E0kcLClTL4w')

    expect(unwrapYoutubeEmbed(value)).toBeUndefined()
  })
})
