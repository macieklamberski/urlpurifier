import { describe, expect, it } from 'bun:test'
import { unwrapLemmyImageProxy } from './lemmyImageProxy.js'

describe('unwrapLemmyImageProxy', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://lemmy.ml/api/v3/image_proxy?url=https%3A%2F%2Flemmy.dbzer0.com%2Fpictrs%2Fimage%2F8dba8aae-ce58-420e-bddc-643c7cdedac1.webp',
    )
    const expected =
      'https://lemmy.dbzer0.com/pictrs/image/8dba8aae-ce58-420e-bddc-643c7cdedac1.webp'

    expect(unwrapLemmyImageProxy(value)).toBe(expected)
  })

  it('should extract the source on another instance', () => {
    const value = new URL(
      'https://infosec.pub/api/v3/image_proxy?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapLemmyImageProxy(value)).toBe(expected)
  })

  it('should extract the source on the v4 path', () => {
    const value = new URL(
      'https://lemmy.ml/api/v4/image/proxy?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapLemmyImageProxy(value)).toBe(expected)
  })

  it('should return undefined for another path of the api', () => {
    const value = new URL(
      'https://lemmy.ml/api/v3/resolve_object?q=https%3A%2F%2Fexample.com%2Fphoto.jpg&url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapLemmyImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for another path ending in the same segment', () => {
    const value = new URL(
      'https://example.com/tools/image_proxy?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapLemmyImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for a source on the site itself', () => {
    const value = new URL(
      'https://lemmy.ml/api/v3/image_proxy?url=%2Fpictrs%2Fimage%2F8dba8aae.webp',
    )

    expect(unwrapLemmyImageProxy(value)).toBeUndefined()
  })
})
