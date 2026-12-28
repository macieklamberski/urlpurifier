import { describe, expect, it } from 'bun:test'
import { unwrapThumbor } from './thumbor.js'

describe('unwrapThumbor', () => {
  it('should extract a source that drops its scheme', () => {
    const value = new URL(
      'https://cdn.vox-cdn.com/thumbor/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/0x0:3000x2000/1200x800/filters:focal(1260x760:1740x1240)/cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg',
    )
    const expected = 'cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg'

    expect(unwrapThumbor(value)).toBe(expected)
  })

  it('should extract the source without a signature', () => {
    const value = new URL(
      'https://duet-cdn.vox-cdn.com/thumbor/0x0:1920x1080/640x427/filters:focal(960x540:961x541):format(webp)/cdn.vox-cdn.com/uploads/chorus_asset/file/25708135/photo.jpeg',
    )
    const expected = 'cdn.vox-cdn.com/uploads/chorus_asset/file/25708135/photo.jpeg'

    expect(unwrapThumbor(value)).toBe(expected)
  })

  it('should extract the source after a signature alone', () => {
    const value = new URL(
      'https://cdn.theatlantic.com/thumbor/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/https://cdn.theatlantic.com/media/img/posts/2026/01/photo/original.png',
    )
    const expected = 'https://cdn.theatlantic.com/media/img/posts/2026/01/photo/original.png'

    expect(unwrapThumbor(value)).toBe(expected)
  })

  it('should extract the source after an encoded filter', () => {
    const value = new URL(
      'https://thumbor.forbes.com/thumbor/fit-in/416x416/filters%3Aformat(jpg)/https%3A%2F%2Fspecials-images.forbesimg.com%2Fimageserve%2F6144db965f8aac7b60537b2d%2F0x0.jpg',
    )
    const expected =
      'https://specials-images.forbesimg.com/imageserve/6144db965f8aac7b60537b2d/0x0.jpg'

    expect(unwrapThumbor(value)).toBe(expected)
  })

  it('should extract the source after an empty size', () => {
    const value = new URL(
      'https://thumbor.forbes.com/thumbor/fit-in/x/https://www.forbes.com/health/wp-content/uploads/2023/01/photo.png',
    )
    const expected = 'https://www.forbes.com/health/wp-content/uploads/2023/01/photo.png'

    expect(unwrapThumbor(value)).toBe(expected)
  })

  it('should extract the source after a version segment', () => {
    const value = new URL(
      'https://resizing.flixster.com/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/fit-in/352x330/v2/https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p27307_k_v10_aa.jpg',
    )
    const expected =
      'https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p27307_k_v10_aa.jpg'

    expect(unwrapThumbor(value)).toBe(expected)
  })

  it('should extract the source after the local images path', () => {
    const value = new URL(
      'https://cache.skoob.com.br/local/images//RBcVQ65aBcDeFgHiJkLmNoPqRsT=/200x/center/top/smart/filters:format(jpeg)/https://skoob.s3.amazonaws.com/livros/590839/photo.jpg',
    )
    const expected = 'https://skoob.s3.amazonaws.com/livros/590839/photo.jpg'

    expect(unwrapThumbor(value)).toBe(expected)
  })

  it('should extract the source of an unsafe link', () => {
    const value = new URL(
      'https://cdn.vox-cdn.com/unsafe/1200x800/smart/cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg',
    )
    const expected = 'cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg'

    expect(unwrapThumbor(value)).toBe(expected)
  })

  it('should return undefined for a picture with a watermark', () => {
    const value = new URL(
      'https://cdn.vox-cdn.com/thumbor/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/1200x800/filters:format(webp):watermark(https://example.com/logo.png,10,10,50)/cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg',
    )

    expect(unwrapThumbor(value)).toBeUndefined()
  })

  it('should return undefined for a watermark with an encoded parenthesis', () => {
    const value = new URL(
      'https://cdn.vox-cdn.com/thumbor/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/1200x800/filters:watermark%28logo.png,10,10,50%29/cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg',
    )

    expect(unwrapThumbor(value)).toBeUndefined()
  })

  it('should return undefined for a picture with drawn text', () => {
    const value = new URL(
      'https://cdn.vox-cdn.com/thumbor/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/1200x800/filters:text(Photo,10,10,black)/cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg',
    )

    expect(unwrapThumbor(value)).toBeUndefined()
  })

  it('should return undefined for a picture with a frame', () => {
    const value = new URL(
      'https://cdn.vox-cdn.com/thumbor/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/1200x800/filters:frame(frame.png)/cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg',
    )

    expect(unwrapThumbor(value)).toBeUndefined()
  })

  it('should return undefined for a source that is a path on the same host', () => {
    const value = new URL(
      'https://cdn.theatlantic.com/thumbor/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/672x672/media/img/posts/2020/11/photo/original.jpg',
    )

    expect(unwrapThumbor(value)).toBeUndefined()
  })

  it('should return undefined for an original image', () => {
    const value = new URL(
      'https://cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg',
    )

    expect(unwrapThumbor(value)).toBeUndefined()
  })

  it('should return undefined for a page', () => {
    const value = new URL(
      'https://www.forbes.com/sites/example/2026/01/02/smart/https://example.com/photo.jpg',
    )

    expect(unwrapThumbor(value)).toBeUndefined()
  })

  it('should return undefined for the same path on another host', () => {
    const value = new URL(
      'https://cdn.vox-cdn.com.example.com/thumbor/RBcVQ65aBcDeFgHiJkLmNoPqRsT=/1200x800/cdn.vox-cdn.com/uploads/chorus_image/image/54339307/669370226.0.jpg',
    )

    expect(unwrapThumbor(value)).toBeUndefined()
  })
})
