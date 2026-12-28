import { describe, expect, it } from 'bun:test'
import { unwrapTimeIncImage } from './timeIncImage.js'

describe('unwrapTimeIncImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://imagesvc.meredithcorp.io/v3/mm/image?url=https%3A%2F%2Fexample.com%2Fuserphotos%2F131597.jpg&w=380&h=254&c=sc&poi=face&q=85',
    )
    const expected = 'https://example.com/userphotos/131597.jpg'

    expect(unwrapTimeIncImage(value)).toBe(expected)
  })

  it('should extract the source on the older host', () => {
    const value = new URL(
      'https://imagesvc.timeincapp.com/v3/fan/image?url=https://example.com/wp-content/uploads/getty-images/2017/07/1168830330.jpeg&',
    )
    const expected = 'https://example.com/wp-content/uploads/getty-images/2017/07/1168830330.jpeg'

    expect(unwrapTimeIncImage(value)).toBe(expected)
  })

  it('should extract the source from a path with a trailing slash', () => {
    const value = new URL(
      'https://imagesvc.timeincapp.com/v3/foundry/image/?q=70&w=1440&url=https%3A%2F%2Fexample.com%2F2018%2F05%2Fdazzler-1.jpg%3Fquality%3D85',
    )
    const expected = 'https://example.com/2018/05/dazzler-1.jpg?quality=85'

    expect(unwrapTimeIncImage(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://imagesvc.meredithcorp.io/v3/mm/video?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapTimeIncImage(value)).toBeUndefined()
  })

  it('should return undefined for a path that only ends in the image path', () => {
    const value = new URL(
      'https://imagesvc.meredithcorp.io/x/v3/mm/image?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapTimeIncImage(value)).toBeUndefined()
  })

  it('should return undefined for a path past the image path', () => {
    const value = new URL(
      'https://imagesvc.meredithcorp.io/v3/mm/image/extra?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapTimeIncImage(value)).toBeUndefined()
  })
})
