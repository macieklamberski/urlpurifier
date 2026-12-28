import { describe, expect, it } from 'bun:test'
import { unwrapSlackImage } from './slackImage.js'

describe('unwrapSlackImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://slack-imgs.com/?c=1&o1=ro&url=https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FEUEGbRcXgAMkEvM.png',
    )
    const expected = 'https://pbs.twimg.com/media/EUEGbRcXgAMkEvM.png'

    expect(unwrapSlackImage(value)).toBe(expected)
  })

  it('should keep the size suffix of the source', () => {
    const value = new URL(
      'https://slack-imgs.com/?c=1&o1=ro&url=https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FHPjGb2lWMAAfcTC.png%3Alarge',
    )
    const expected = 'https://pbs.twimg.com/media/HPjGb2lWMAAfcTC.png:large'

    expect(unwrapSlackImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://slack-imgs.com/?c=1&o1=ro&url=https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FEUEGbRcXgAMkEvM.png#top',
    )
    const expected = 'https://pbs.twimg.com/media/EUEGbRcXgAMkEvM.png'

    expect(unwrapSlackImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://slack-imgs.com/?c=1&o1=ro')

    expect(unwrapSlackImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://slack-imgs.com/files?url=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapSlackImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL(
      'https://example.org/?c=1&o1=ro&url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapSlackImage(value)).toBeUndefined()
  })
})
