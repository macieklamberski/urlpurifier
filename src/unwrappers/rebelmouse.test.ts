import { describe, expect, it } from 'bun:test'
import { unwrapRebelmouse } from './rebelmouse.js'

describe('unwrapRebelmouse', () => {
  it('should extract the JW Player script in jwplayer_video_url', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?jwplayer_video_url=https%3A%2F%2Fcontent.jwplatform.com%2Fplayers%2FVJuVAhyj-4mfZ1NcF.js',
    )
    const expected = 'https://content.jwplatform.com/players/VJuVAhyj-4mfZ1NcF.js'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should extract a JW Player script on cdn.jwplayer.com', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?jwplayer_video_url=https%3A%2F%2Fcdn.jwplayer.com%2Fplayers%2FhVoHh4GA-FvQKszTI.js',
    )
    const expected = 'https://cdn.jwplayer.com/players/hVoHh4GA-FvQKszTI.js'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should extract a JW Player script named without its scheme', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?jwplayer_video_url=%2F%2Fcontent.jwplatform.com%2Fplayers%2FVJuVAhyj-4mfZ1NcF.js',
    )
    const expected = '//content.jwplatform.com/players/VJuVAhyj-4mfZ1NcF.js'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should extract the player in video_url', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?video_url=https%3A%2F%2Fmm-v2.simplestream.com%2Fiframe%2Fplayer.php%3Fkey%3D3Li3Nt2Qs8Ct3Xq9Fi5Uy0Mb2Bj0Qs%26player%3DGB003%26uvid%3D52652403%26type%3Dvod',
    )
    const expected =
      'https://mm-v2.simplestream.com/iframe/player.php?key=3Li3Nt2Qs8Ct3Xq9Fi5Uy0Mb2Bj0Qs&player=GB003&uvid=52652403&type=vod'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should decode a twice-encoded player in video_url', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?video_url=https%253A%252F%252Fwww.youtube.com%252Fembed%252FdQw4w9WgXcQ',
    )
    const expected = 'https://www.youtube.com/embed/dQw4w9WgXcQ'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should compose the tweet page from id and screen_name', () => {
    const value = new URL(
      'https://www.example.com/res/community/twitter_embed/?iframe_id=twitter-embed-723349244531204096&created_ts=1461294873.0&screen_name=yeswecode&id=723349244531204096&name=yeswecode',
    )
    const expected = 'https://x.com/yeswecode/status/723349244531204096'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should match the path in any case', () => {
    const value = new URL(
      'https://www.example.com/RES/Scraper/Embed/?jwplayer_video_url=https%3A%2F%2Fcontent.jwplatform.com%2Fplayers%2FVJuVAhyj-4mfZ1NcF.js',
    )
    const expected = 'https://content.jwplatform.com/players/VJuVAhyj-4mfZ1NcF.js'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should unwrap a script on any host in jwplayer_video_url', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?jwplayer_video_url=https%3A%2F%2Fexample.org%2Fplayers%2FVJuVAhyj-4mfZ1NcF.js',
    )
    const expected = 'https://example.org/players/VJuVAhyj-4mfZ1NcF.js'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should return undefined for a script that is not http in jwplayer_video_url', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?jwplayer_video_url=ftp%3A%2F%2Fcontent.jwplatform.com%2Fplayers%2FVJuVAhyj-4mfZ1NcF.js',
    )

    expect(unwrapRebelmouse(value)).toBeUndefined()
  })

  it('should return undefined for a relative script in jwplayer_video_url', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?jwplayer_video_url=%2Fplayers%2FVJuVAhyj-4mfZ1NcF.js',
    )

    expect(unwrapRebelmouse(value)).toBeUndefined()
  })

  it('should return undefined for a player that is not http in video_url', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?video_url=javascript%3Aalert(1)',
    )

    expect(unwrapRebelmouse(value)).toBeUndefined()
  })

  it('should extract a player without a scheme in video_url', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/?video_url=player.example.org%2Fembed%2F123',
    )
    const expected = 'player.example.org/embed/123'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should return undefined for a player frame without a carrier', () => {
    const value = new URL('https://www.example.com/res/scraper/embed/')

    expect(unwrapRebelmouse(value)).toBeUndefined()
  })

  it('should return undefined for the player path below a prefix', () => {
    const value = new URL(
      'https://www.example.com/x/res/scraper/embed/?jwplayer_video_url=https%3A%2F%2Fcontent.jwplatform.com%2Fplayers%2FVJuVAhyj-4mfZ1NcF.js',
    )

    expect(unwrapRebelmouse(value)).toBeUndefined()
  })

  it('should return undefined for the player path with a segment after it', () => {
    const value = new URL(
      'https://www.example.com/res/scraper/embed/extra?jwplayer_video_url=https%3A%2F%2Fcontent.jwplatform.com%2Fplayers%2FVJuVAhyj-4mfZ1NcF.js',
    )

    expect(unwrapRebelmouse(value)).toBeUndefined()
  })

  it('should return undefined for a tweet id that is not digits', () => {
    const value = new URL(
      'https://www.example.com/res/community/twitter_embed/?screen_name=yeswecode&id=72334924453120409x',
    )

    expect(unwrapRebelmouse(value)).toBeUndefined()
  })

  it('should compose the tweet page from id alone for a frame without screen_name', () => {
    const value = new URL(
      'https://www.example.com/res/community/twitter_embed/?id=723349244531204096',
    )
    const expected = 'https://x.com/i/status/723349244531204096'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should compose the tweet page from id alone for an empty screen_name', () => {
    const value = new URL(
      'https://www.example.com/res/community/twitter_embed/?screen_name=&id=723349244531204096',
    )
    const expected = 'https://x.com/i/status/723349244531204096'

    expect(unwrapRebelmouse(value)).toBe(expected)
  })

  it('should return undefined for a tweet frame without id', () => {
    const value = new URL(
      'https://www.example.com/res/community/twitter_embed/?screen_name=yeswecode',
    )

    expect(unwrapRebelmouse(value)).toBeUndefined()
  })
})
