import { describe, expect, it } from 'bun:test'
import { unwrapEmbedlyImage } from './embedlyImage.js'

const imageUrls = [
  'https://i.embed.ly/1/image?url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg&key=3ce26dc7e3454db5820ba084d28b4935',
  'https://i.embed.ly/1/image/Resize?key=92b31102528511e1a2ec4040d3dc5c07&width=800&grow=true&url=https://i.ytimg.com/vi/yJOQiyLFMNY/hqdefault.jpg',
  'https://i.embed.ly/1/display/resize?key=1e6a1a1efdb011df84894040444cdc60&url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg&width=810',
  'https://i-cdn.embed.ly/1/display/crop?height=300&key=fd92ebbc52fc43fb98f69e50e7893c13&url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg&width=636',
  'https://i.embed.ly/?key=4d90b544096f11e084894040444cdc60&url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg&maxwidth=100&maxheight=100',
]

describe('unwrapEmbedlyImage', () => {
  it.each(imageUrls)('should extract the image from %s', (value) => {
    const expected = 'https://i.ytimg.com/vi/yJOQiyLFMNY/hqdefault.jpg'

    expect(unwrapEmbedlyImage(new URL(value))).toBe(expected)
  })

  it('should drop the link fragment on an image', () => {
    const value = new URL(
      'https://i.embed.ly/1/image?url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyJOQiyLFMNY%2Fhqdefault.jpg#top',
    )
    const expected = 'https://i.ytimg.com/vi/yJOQiyLFMNY/hqdefault.jpg'

    expect(unwrapEmbedlyImage(value)).toBe(expected)
  })

  it('should return undefined for another path on the image host', () => {
    const value = new URL('https://i.embed.ly/1/extract?url=https%3A%2F%2Fexample.com%2Fpage')

    expect(unwrapEmbedlyImage(value)).toBeUndefined()
  })
})
