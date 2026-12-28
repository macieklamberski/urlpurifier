import { describe, expect, it } from 'bun:test'
import { unwrapCnetRedirect } from './cnetRedirect.js'

describe('unwrapCnetRedirect', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://dw.com.com/redir?edId=3&siteId=4&oId=3000-2349_4-10547103&ontId=2349_4&lop=link&tag=tdw_dltext&ltype=dl_dlnow&pid=10547104&destUrl=http%3A%2F%2Fdownload.cnet.com%2F3001-2349_4-10547103.html%3Fspi%3D95c6183bdc7b767ae3ff1d032ce797d4',
    )
    const expected =
      'http://download.cnet.com/3001-2349_4-10547103.html?spi=95c6183bdc7b767ae3ff1d032ce797d4'

    expect(unwrapCnetRedirect(value)).toBe(expected)
  })

  it('should extract the file of a podcast link', () => {
    const value = new URL(
      'http://dw.com.com/redir/file.mp4?siteid=139&ctype=rss;podcast&cval=spvideofeed;6360731&destURL=http://www.example.com/video/itunes/12s0430_sd_DL.m4v',
    )
    const expected = 'http://www.example.com/video/itunes/12s0430_sd_DL.m4v'

    expect(unwrapCnetRedirect(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('http://dw.com.com/redir?edId=3&siteId=4&oId=3000-2349_4-10547103')

    expect(unwrapCnetRedirect(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('http://dw.com.com/clear/c.gif?destUrl=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapCnetRedirect(value)).toBeUndefined()
  })

  it('should return undefined for a path below the file name', () => {
    const value = new URL(
      'http://dw.com.com/redir/file.mp4/x?destUrl=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapCnetRedirect(value)).toBeUndefined()
  })

  it('should return undefined for the redirect below another path', () => {
    const value = new URL('http://dw.com.com/x/redir?destUrl=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapCnetRedirect(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/redir?destUrl=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapCnetRedirect(value)).toBeUndefined()
  })
})
