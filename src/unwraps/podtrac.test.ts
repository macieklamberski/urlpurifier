import { describe, expect, it } from 'bun:test'
import { unwrapPodtrac } from './podtrac.js'

describe('unwrapPodtrac', () => {
  it('should extract a target without a scheme from the dts prefix', () => {
    const value = new URL(
      'https://dts.podtrac.com/redirect.mp3/example.com/download/episode/71034392/50028231.mp3',
    )
    const expected = 'https://example.com/download/episode/71034392/50028231.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a target with a scheme from the dts prefix', () => {
    const value = new URL(
      'https://dts.podtrac.com/redirect.mp3/http://example.com/podcasts/lte-V32.mp3',
    )
    const expected = 'http://example.com/podcasts/lte-V32.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a target from the dts prefix under /pts/', () => {
    const value = new URL(
      'https://dts.podtrac.com/pts/redirect.mp3/example.com/filmjunk/gamejunk274.mp3',
    )
    const expected = 'https://example.com/filmjunk/gamejunk274.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a target from the www prefix', () => {
    const value = new URL(
      'https://www.podtrac.com/pts/redirect.mp3/example.com/broadway/20260622-br-classnotes.mp3',
    )
    const expected = 'https://example.com/broadway/20260622-br-classnotes.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should keep the target query string from the bare host prefix', () => {
    const value = new URL(
      'https://podtrac.com/pts/redirect.mp3/example.com/d/clips/c2c2dd32/audio.mp3?utm_source=Podcast&in_playlist=b676c68a',
    )
    const expected =
      'https://example.com/d/clips/c2c2dd32/audio.mp3?utm_source=Podcast&in_playlist=b676c68a'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a target from the query of the www prefix', () => {
    const value = new URL(
      'http://www.podtrac.com/pts/redirect.mp3?http://example.com/podcast/TREKSF_141.mp3',
    )
    const expected = 'http://example.com/podcast/TREKSF_141.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a target from the query on the bare host', () => {
    const value = new URL(
      'http://podtrac.com/pts/redirect.mp3?http://example.com/podcast/episode.mp3',
    )
    const expected = 'http://example.com/podcast/episode.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a target from the query on the .net host', () => {
    const value = new URL(
      'http://www.podtrac.net/pts/redirect.mp3?http://example.com/podcast/episode.mp3',
    )
    const expected = 'http://example.com/podcast/episode.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a target from the query after a trailing slash', () => {
    const value = new URL(
      'http://www.podtrac.com/pts/redirect.mp3/?http://example.com/download/aaapodcast_episode236.mp3',
    )
    const expected = 'http://example.com/download/aaapodcast_episode236.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should skip empty segments after the prefix', () => {
    const value = new URL(
      'https://dts.podtrac.com/redirect.mp3///example.com/podcast_audio/JDD_2020_Dec.mp3',
    )
    const expected = 'https://example.com/podcast_audio/JDD_2020_Dec.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should leave the next prefix in a chain for the next pass', () => {
    const value = new URL(
      'https://dts.podtrac.com/redirect.mp3/chrt.fm/track/29E4C9/example.com/Galaxy_108.mp3',
    )
    const expected = 'https://chrt.fm/track/29E4C9/example.com/Galaxy_108.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should return undefined when the prefix has no target', () => {
    const value = new URL('https://dts.podtrac.com/redirect.mp3/')

    expect(unwrapPodtrac(value)).toBeUndefined()
  })

  it('should extract a target with a scheme when the slash after the extension is missing', () => {
    const value = new URL(
      'https://dts.podtrac.com/redirect.mp3https://example.com/dd/7c/2c/4b98cd420f.mp3',
    )
    const expected = 'https://example.com/dd/7c/2c/4b98cd420f.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a single-slash target when the slash after the www extension is missing', () => {
    const value = new URL(
      'http://www.podtrac.com/pts/redirect.mp3https:/example.com/episodes/Hopinions144.mp3',
    )
    const expected = 'https:/example.com/episodes/Hopinions144.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a target after a stray dot following the extension', () => {
    const value = new URL(
      'http://www.podtrac.com/pts/redirect.mp3./example.com/stream/2329399343-interview.mp3',
    )
    const expected = 'http://example.com/stream/2329399343-interview.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should extract a target after the show segment on the play host', () => {
    const value = new URL(
      'http://play.podtrac.com/APM-SplendidTable/example.com/itunes/d/podcast/splendidtable_20161028_64.mp3',
    )
    const expected = 'http://example.com/itunes/d/podcast/splendidtable_20161028_64.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should return undefined for a query that holds no http url', () => {
    const value = new URL('http://www.podtrac.com/pts/redirect.mp3?ftp://example.com/episode.mp3')

    expect(unwrapPodtrac(value)).toBeUndefined()
  })

  it('should return undefined for other paths on the hosts', () => {
    const value = new URL(
      'http://www.podtrac.com/PodtracPlayer/podtracplayer.aspx?podcast=http://example.com/podcast',
    )

    expect(unwrapPodtrac(value)).toBeUndefined()
  })

  it('should return undefined for the redirect path without /pts/ on the www host', () => {
    const value = new URL('https://www.podtrac.com/redirect.mp3/example.com/episode.mp3')

    expect(unwrapPodtrac(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL('https://example.com/redirect.mp3/example.org/episode.mp3')

    expect(unwrapPodtrac(value)).toBeUndefined()
  })

  it('should keep a target without a scheme behind the http New York Times host', () => {
    const value = new URL(
      'http://dts.podtrac.nytimes.com/redirect.mp3/example.com/podcasts/2011/12/01/1201popcast.mp3',
    )
    const expected = 'example.com/podcasts/2011/12/01/1201popcast.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should keep the http scheme of the dts prefix on a target without one', () => {
    const value = new URL(
      'http://dts.podtrac.com/redirect.mp3/example.com/stream/325441224-devdiary-dev-diary-podcast-update.mp3',
    )
    const expected = 'http://example.com/stream/325441224-devdiary-dev-diary-podcast-update.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  // Constructed: no link in the walk carries an encoded target.
  const encodedQueryValues = [
    'http://www.podtrac.com/pts/redirect.mp3?http%3A%2F%2Fexample.com%2Fpodcast%2FTREKSF_141.mp3',
    'http://www.podtrac.com/pts/redirect.mp3?http%253A%252F%252Fexample.com%252Fpodcast%252FTREKSF_141.mp3',
  ]

  it.each(encodedQueryValues)('should decode an encoded target in the query in %s', (value) => {
    const expected = 'http://example.com/podcast/TREKSF_141.mp3'

    expect(unwrapPodtrac(new URL(value))).toBe(expected)
  })

  // Constructed: no link in the walk carries an encoded target.
  const encodedGluedValues = [
    'https://dts.podtrac.com/redirect.mp3https%3A%2F%2Fexample.com%2Fdd%2F7c%2F2c%2F4b98cd420f.mp3',
    'https://dts.podtrac.com/redirect.mp3https%253A%252F%252Fexample.com%252Fdd%252F7c%252F2c%252F4b98cd420f.mp3',
  ]

  it.each(encodedGluedValues)(
    'should decode an encoded target with no slash after the extension in %s',
    (value) => {
      const expected = 'https://example.com/dd/7c/2c/4b98cd420f.mp3'

      expect(unwrapPodtrac(new URL(value))).toBe(expected)
    },
  )

  it('should decode an encoded target with no slash after the extension on www.podtrac.com', () => {
    const value = new URL(
      'http://www.podtrac.com/pts/redirect.mp3https%3A%2F%2Fexample.com%2Fepisodes%2FHopinions144.mp3',
    )
    const expected = 'https://example.com/episodes/Hopinions144.mp3'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should keep the raw query after an encoded target in the query as written', () => {
    const value = new URL(
      'http://www.podtrac.com/pts/redirect.mp3?http%3A%2F%2Fexample.com%2Fpodcast%2FTREKSF_141.mp3&ref=a%26b',
    )
    const expected = 'http://example.com/podcast/TREKSF_141.mp3&ref=a%26b'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should keep the raw query after an encoded target ending at a raw question mark', () => {
    const value = new URL(
      'http://www.podtrac.com/pts/redirect.mp3?https%3A%2F%2Fexample.com%2Fe.mp3?ref=a%26b',
    )
    const expected = 'https://example.com/e.mp3?ref=a%26b'

    expect(unwrapPodtrac(value)).toBe(expected)
  })

  it('should keep the link fragment after an encoded target in the query', () => {
    const value = new URL(
      'http://www.podtrac.com/pts/redirect.mp3?https%3A%2F%2Fexample.com%2Fe.mp3#lf',
    )
    const expected = 'https://example.com/e.mp3#lf'

    expect(unwrapPodtrac(value)).toBe(expected)
  })
})
