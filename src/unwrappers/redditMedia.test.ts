import { describe, expect, it } from 'bun:test'
import { unwrapRedditMedia } from './redditMedia.js'

describe('unwrapRedditMedia', () => {
  it('should extract the image', () => {
    const value = new URL(
      'https://www.reddit.com/media?url=https%3A%2F%2Fi.redd.it%2Fqvnc7klynz711.png',
    )
    const expected = 'https://i.redd.it/qvnc7klynz711.png'

    expect(unwrapRedditMedia(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://www.reddit.com/submit?url=https%3A%2F%2Fi.redd.it%2Fqvnc7klynz711.png',
    )

    expect(unwrapRedditMedia(value)).toBeUndefined()
  })
})
