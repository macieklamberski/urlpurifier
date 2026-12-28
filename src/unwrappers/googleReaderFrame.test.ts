import { describe, expect, it } from 'bun:test'
import { unwrapGoogleReaderFrame } from './googleReaderFrame.js'

describe('unwrapGoogleReaderFrame', () => {
  it('should extract the player', () => {
    const value = new URL(
      'http://reader.googleusercontent.com/reader/embediframe?src=http://www.youtube.com/v/LsOo3jzkhYA',
    )
    const expected = 'http://www.youtube.com/v/LsOo3jzkhYA'

    expect(unwrapGoogleReaderFrame(value)).toBe(expected)
  })

  it('should decode the query of the player and drop the size of the frame', () => {
    const value = new URL(
      'http://reader.googleusercontent.com/reader/embediframe?src=http://www.youtube.com/v/3sZ9HfeYLN8?fs%3D1%26hl%3Dpt_PT&width=480&height=385',
    )
    const expected = 'http://www.youtube.com/v/3sZ9HfeYLN8?fs=1&hl=pt_PT'

    expect(unwrapGoogleReaderFrame(value)).toBe(expected)
  })

  it('should return undefined for a player that reads its video from flashVars', () => {
    const value = new URL(
      'http://reader.googleusercontent.com/reader/embediframe?src=http://www.flickr.com/apps/video/stewart.swf?v%3D71377&width=400&height=300&flashVars=intl_lang%3Dzh-hk%26photo_id%3D2479491895',
    )

    expect(unwrapGoogleReaderFrame(value)).toBeUndefined()
  })

  it('should return undefined without a player', () => {
    const value = new URL('http://reader.googleusercontent.com/reader/embediframe?width=480')

    expect(unwrapGoogleReaderFrame(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'http://reader.googleusercontent.com/reader/view?src=http://www.youtube.com/v/LsOo3jzkhYA',
    )

    expect(unwrapGoogleReaderFrame(value)).toBeUndefined()
  })
})
