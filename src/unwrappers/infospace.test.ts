import { describe, expect, it } from 'bun:test'
import { unwrapInfospace } from './infospace.js'

describe('unwrapInfospace', () => {
  it('should extract the target from the ru param', () => {
    const value = new URL(
      'http://click.infospace.com/ClickHandler.ashx?du=http%3a%2f%2f3.bp.example.com%2fimg.jpg&ru=http%3a%2f%2f3.bp.example.com%2fimg.jpg&ld=20120105&ap=1&app=1&c=dogpile',
    )
    const expected = 'http://3.bp.example.com/img.jpg'

    expect(unwrapInfospace(value)).toBe(expected)
  })

  it('should extract the target from the query encoded in the encp param', () => {
    const value = new URL(
      'http://ccs.infospace.com/ClickHandler.ashx?encp=ld%3d20161024%26app%3d1%26c%3dairziphosted%26s%3dairzip%26en%3dL3uXZvn7lGF%252bJ7ci1QCbRRm%26ru%3dhttps%253a%252f%252ffiles.example.com%252f2014%252f11%252fsilueta.png%26coi%3d772%26du%3dhttps%253a%252f%252ffiles.example.com%252f2014%252f11%252fsilueta.png%26hash%3dB1307DE9C075E05C20A6638A6A1557AC&ap=9&cop=main-title',
    )
    const expected = 'https://files.example.com/2014/11/silueta.png'

    expect(unwrapInfospace(value)).toBe(expected)
  })

  it('should return undefined when the encp query holds only the display url', () => {
    const value = new URL(
      'http://ccs.infospace.com/ClickHandler.ashx?encp=ld%3d20161024%26app%3d1%26du%3dhttps%253a%252f%252fexample.com%252f&ap=9&cop=main-title',
    )

    expect(unwrapInfospace(value)).toBeUndefined()
  })

  it('should extract the target of a Dogpile result on cs.dogpile.com', () => {
    const value = new URL(
      'http://cs.dogpile.com/ClickHandler.ashx?du=http%3a%2f%2fexample.com%2fhoroscope%2f&ru=http%3a%2f%2fexample.com%2fhoroscope%2f&ld=20130218&ap=3&app=1&c=info.dogpl&s=dogpile&coi=239137&cop=main-title',
    )
    const expected = 'http://example.com/horoscope/'

    expect(unwrapInfospace(value)).toBe(expected)
  })

  it('should extract the target of a Dogpile result on ccs.dogpile.com', () => {
    const value = new URL(
      'http://ccs.dogpile.com/ClickHandler.ashx?encp=ld%3d20160810%26app%3d1%26c%3dinfo.dogpl%26ru%3dhttp%253a%252f%252fexample.com%252fbooks%252f&ap=1&cop=main-title',
    )
    const expected = 'http://example.com/books/'

    expect(unwrapInfospace(value)).toBe(expected)
  })

  it('should extract the target of a WebCrawler result on ccs.webcrawler.com', () => {
    const value = new URL(
      'http://ccs.webcrawler.com/ClickHandler.ashx?du=example.com%2f%3fNew-Yorks-Good-Samaritan-Law&ru=http%3a%2f%2fexample.com%2f%3fNew-Yorks-Good-Samaritan-Law',
    )
    const expected = 'http://example.com/?New-Yorks-Good-Samaritan-Law'

    expect(unwrapInfospace(value)).toBe(expected)
  })

  it('should return undefined when only the display url is present', () => {
    const value = new URL(
      'http://click.infospace.com/ClickHandler.ashx?du=example.com%2fpage&c=dogpile',
    )

    expect(unwrapInfospace(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('http://click.infospace.com/other.ashx?ru=http%3a%2f%2fexample.com%2f')

    expect(unwrapInfospace(value)).toBeUndefined()
  })
})
