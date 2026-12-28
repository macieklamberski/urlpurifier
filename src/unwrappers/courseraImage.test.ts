import { describe, expect, it } from 'bun:test'
import { unwrapCourseraImage } from './courseraImage.js'

describe('unwrapCourseraImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://d3njjcbhbojbot.cloudfront.net/api/utilities/v1/imageproxy/https://coursera.s3.amazonaws.com/topics/algs4partI/large-icon.png',
    )
    const expected = 'https://coursera.s3.amazonaws.com/topics/algs4partI/large-icon.png'

    expect(unwrapCourseraImage(value)).toBe(expected)
  })

  it('should drop the options in the query', () => {
    const value = new URL(
      'https://d3njjcbhbojbot.cloudfront.net/api/utilities/v1/imageproxy/https://coursera.s3.amazonaws.com/topics/algs4partI/large-icon.png?auto=format%2Ccompress&dpr=1&w=75&h=75&fit=crop',
    )
    const expected = 'https://coursera.s3.amazonaws.com/topics/algs4partI/large-icon.png'

    expect(unwrapCourseraImage(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://d3njjcbhbojbot.cloudfront.net/api/utilities/v1/redirect/https://coursera.s3.amazonaws.com/topics/algs4partI/large-icon.png',
    )

    expect(unwrapCourseraImage(value)).toBeUndefined()
  })
})
