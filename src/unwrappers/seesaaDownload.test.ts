import { describe, expect, it } from 'bun:test'
import { unwrapSeesaaDownload } from './seesaaDownload.js'

describe('unwrapSeesaaDownload', () => {
  it('should extract the target of a file link', () => {
    const value = new URL(
      'https://blog.seesaa.jp/pages/tools/download/play?d=9a0b116f825274c077f4d46e0a3b8de0&u=http://example.up.seesaa.net/image/pd101017.mp3',
    )
    const expected = 'http://example.up.seesaa.net/image/pd101017.mp3'

    expect(unwrapSeesaaDownload(value)).toBe(expected)
  })

  it('should extract the target of the warning page', () => {
    const value = new URL(
      'https://blog.seesaa.jp/pages/tools/download/index?d=b58badabc1b619a729334f07b1b1d524&u=https://example.up.seesaa.net/image/VID_20260528.mp4',
    )
    const expected = 'https://example.up.seesaa.net/image/VID_20260528.mp4'

    expect(unwrapSeesaaDownload(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL(
      'https://blog.seesaa.jp/pages/tools/download/play?d=9a0b116f825274c077f4d46e0a3b8de0',
    )

    expect(unwrapSeesaaDownload(value)).toBeUndefined()
  })

  it('should return undefined for the video log', () => {
    const value = new URL(
      'https://blog.seesaa.jp/pages/tools/external_video_log?vid=kPVNukUjI9E&type=1&u=http%3A%2F%2Fexample.seesaa.net%2F',
    )

    expect(unwrapSeesaaDownload(value)).toBeUndefined()
  })
})
