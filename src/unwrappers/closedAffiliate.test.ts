import { describe, expect, it } from 'bun:test'
import { unwrapClosedAffiliate } from './closedAffiliate.js'

describe('unwrapClosedAffiliate', () => {
  it('should extract the target of a VigLink click', () => {
    const value = new URL(
      'http://click.xda-developers.com/api/click?format=go&loc=http%3A%2F%2Fforum.xda-developers.com%2Fshowthread.php%3Ft%3D2299742&v=1&out=http%3A%2F%2Fwww.example.com%2F%3F451vt3ab3hs95&ref=http%3A%2F%2Fforum.xda-developers.com%2Fforumdisplay.php%3Ff%3D1684',
    )
    const expected = 'http://www.example.com/?451vt3ab3hs95'

    expect(unwrapClosedAffiliate(value)).toBe(expected)
  })

  it('should extract the target of a Skimlinks redirect', () => {
    const value = new URL(
      'http://go.theguardian.com/?id=114047X1572903&url=https%3A%2F%2Fwww.example.com%2Fdp%2FB009Z7KMUM&sref=https://www.theguardian.com/technology/askjack/2017/jul/20/how-can-i-make-video-calls',
    )
    const expected = 'https://www.example.com/dp/B009Z7KMUM'

    expect(unwrapClosedAffiliate(value)).toBe(expected)
  })

  it('should return undefined for a click without a target', () => {
    const value = new URL(
      'http://click.xda-developers.com/api/click?format=go&loc=http%3A%2F%2Fforum.xda-developers.com%2Fshowthread.php%3Ft%3D2299742',
    )

    expect(unwrapClosedAffiliate(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'http://click.xda-developers.com/api/ping?out=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapClosedAffiliate(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/api/click?out=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapClosedAffiliate(value)).toBeUndefined()
  })
})
