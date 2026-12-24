import { describe, expect, it } from 'bun:test'
import { unwrapEmbedly } from './embedly.js'

const imageUrls = [
  'https://i.embed.ly/1/image?url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg&key=3ce26dc7e3454db5820ba084d28b4935',
  'https://i.embed.ly/1/image/Resize?key=92b31102528511e1a2ec4040d3dc5c07&width=800&grow=true&url=https://i.ytimg.com/vi/yJOQiyLFMNY/hqdefault.jpg',
  'https://i.embed.ly/1/display/resize?key=1e6a1a1efdb011df84894040444cdc60&url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg&width=810',
  'https://i-cdn.embed.ly/1/display/crop?height=300&key=fd92ebbc52fc43fb98f69e50e7893c13&url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg&width=636',
  'https://i.embed.ly/?key=4d90b544096f11e084894040444cdc60&url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg&maxwidth=100&maxheight=100',
]

describe('unwrapEmbedly', () => {
  it('should extract the player from the src param before the page', () => {
    const value = new URL(
      'https://cdn.embedly.com/widgets/media.html?src=https%3A%2F%2Fvideo.example.com%2Fembed%2FSU4fj_aEMVw&url=https%3A%2F%2Fvideo.example.com%2Fwatch%3Fv%3DSU4fj_aEMVw&image=https%3A%2F%2Fimg.example.com%2Fvi%2FSU4fj_aEMVw%2Fhqdefault.jpg&key=8ee8a2e6a8cc47aab1a5ee67f9a178e0&type=text%2Fhtml',
    )
    const expected = 'https://video.example.com/embed/SU4fj_aEMVw'

    expect(unwrapEmbedly(value)).toBe(expected)
  })

  it('should extract the player from the src param', () => {
    const value = new URL(
      'https://cdn.embedly.com/widgets/media.html?src=https%3A%2F%2Fexample.com%2Fembed',
    )
    const expected = 'https://example.com/embed'

    expect(unwrapEmbedly(value)).toBe(expected)
  })

  it('should extract the page from the url param without a src param', () => {
    const value = new URL(
      'https://cdn.embedly.com/widgets/media.html?url=https%3A%2F%2Fexample.com%2Fwatch%3Fv%3D123',
    )
    const expected = 'https://example.com/watch?v=123'

    expect(unwrapEmbedly(value)).toBe(expected)
  })

  it('should extract the page from the url param when the src param is empty', () => {
    const value = new URL(
      'https://cdn.embedly.com/widgets/media.html?src=&url=https%3A%2F%2Fexample.com%2Fwatch%3Fv%3D123',
    )
    const expected = 'https://example.com/watch?v=123'

    expect(unwrapEmbedly(value)).toBe(expected)
  })

  it('should extract the page on the www host', () => {
    const value = new URL(
      'https://www.embedly.com/widgets/media.html?url=https%3A%2F%2Fexample.com%2Fvideo%2F123',
    )
    const expected = 'https://example.com/video/123'

    expect(unwrapEmbedly(value)).toBe(expected)
  })

  it('should return undefined when both params are missing', () => {
    const value = new URL('https://cdn.embedly.com/widgets/media.html?other=value')

    expect(unwrapEmbedly(value)).toBeUndefined()
  })

  it('should return undefined for non-Embedly hosts', () => {
    const value = new URL('https://example.com/widgets/media.html?src=https%3A%2F%2Fother.com')

    expect(unwrapEmbedly(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'https://cdn.embedly.com/widgets/other.html?src=https%3A%2F%2Fexample.com%2Fpage',
    )

    expect(unwrapEmbedly(value)).toBeUndefined()
  })

  it('should keep the link fragment on the player', () => {
    const value = new URL(
      'https://cdn.embedly.com/widgets/media.html?src=https%3A%2F%2Fexample.com%2Fembed#t=30',
    )
    const expected = 'https://example.com/embed#t=30'

    expect(unwrapEmbedly(value)).toBe(expected)
  })

  it('should extract the page from the older frame', () => {
    const value = new URL(
      'http://media.embed.ly/1/frame?url=http%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3D2zuDXzVYZ68&width=854&secure=true&key=d04bfffea46d4aeda930ec88cc64b87c&height=480',
    )
    const expected = 'http://www.youtube.com/watch?v=2zuDXzVYZ68'

    expect(unwrapEmbedly(value)).toBe(expected)
  })

  it.each(imageUrls)('should extract the image from %s', (value) => {
    const expected = 'https://i.ytimg.com/vi/yJOQiyLFMNY/hqdefault.jpg'

    expect(unwrapEmbedly(new URL(value))).toBe(expected)
  })

  it('should drop the link fragment on an image', () => {
    const value = new URL(
      'https://i.embed.ly/1/image?url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg#top',
    )
    const expected = 'https://i.ytimg.com/vi/yJOQiyLFMNY/hqdefault.jpg'

    expect(unwrapEmbedly(value)).toBe(expected)
  })

  it('should return undefined for another path on the image host', () => {
    const value = new URL('https://i.embed.ly/1/extract?url=https%3A%2F%2Fexample.com%2Fpage')

    expect(unwrapEmbedly(value)).toBeUndefined()
  })
})
