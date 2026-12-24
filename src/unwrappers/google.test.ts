import { describe, expect, it } from 'bun:test'
import { unwrapGoogle } from './google.js'

describe('unwrapGoogle', () => {
  it('should extract target from url param', () => {
    const value = new URL('https://www.google.com/url?url=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract target from q param', () => {
    const value = new URL('https://www.google.com/url?q=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract target on a Google domain with a non-country ending', () => {
    const value = new URL('https://www.google.cat/url?q=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract target on a Google domain with a two-label country ending', () => {
    const value = new URL('https://www.google.it.ao/url?q=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should prefer url param over q param', () => {
    const value = new URL(
      'https://www.google.com/url?url=https%3A%2F%2Freal.com&q=https%3A%2F%2Fwrong.com',
    )
    const expected = 'https://real.com'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should return undefined for non-redirect Google URLs', () => {
    const value = new URL('https://www.google.com/search?q=test')

    expect(unwrapGoogle(value)).toBeUndefined()
  })

  it('should return undefined when target param is missing', () => {
    const value = new URL('https://www.google.com/url?sa=t&source=web')

    expect(unwrapGoogle(value)).toBeUndefined()
  })

  it('should return undefined for non-Google hosts', () => {
    const value = new URL('https://example.com/url?url=https%3A%2F%2Fother.com')

    expect(unwrapGoogle(value)).toBeUndefined()
  })

  it('should extract target from google.de host', () => {
    const value = new URL('https://www.google.de/url?url=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract target from google.co.uk host', () => {
    const value = new URL('https://www.google.co.uk/url?url=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract target without www subdomain', () => {
    const value = new URL('https://google.com/url?url=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract target from maps.google.com subdomain', () => {
    const value = new URL('https://maps.google.com/url?q=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract target from images.google.com subdomain', () => {
    const value = new URL('https://images.google.com/url?q=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract target from clients1.google.com subdomain', () => {
    const value = new URL('https://clients1.google.com/url?q=https%3A%2F%2Fexample.com%2Fpage')
    const expected = 'https://example.com/page'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should keep the link fragment on a redirect target', () => {
    const value = new URL('https://www.google.com/url?q=https%3A%2F%2Fexample.com%2Fpage#section')
    const expected = 'https://example.com/page#section'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract the page of an image result', () => {
    const value = new URL(
      'http://images.google.pt/imgres?imgurl=http://example.com/2008/06/kurt_cobain1.jpg&imgrefurl=http://example.com/2008/06/25/salvem-a-amy/&h=371&w=340&sz=35&hl=pt-PT',
    )
    const expected = 'http://example.com/2008/06/25/salvem-a-amy/'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract the page of an image result from an encoded imgrefurl param', () => {
    const value = new URL(
      'https://www.google.co.in/imgres?imgurl=https%3A%2F%2Fexample.com%2Fuploads%2Fsmb_1-1_1.jpg&imgrefurl=https%3A%2F%2Fexample.com%2Fview.php%3Fid%3D15208&docid=x',
    )
    const expected = 'https://example.com/view.php?id=15208'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should extract the image of an image result without an imgrefurl param', () => {
    const value = new URL('http://images.google.de/imgres?imgurl=http%3A%2F%2Fexample.com%2Fa.jpg')
    const expected = 'http://example.com/a.jpg'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should drop the fragment of an image result', () => {
    const value = new URL(
      'https://www.google.com/imgres?imgurl=https://example.com/a.jpg&imgrefurl=https://example.com/wiki/Angelus_Novus&h=400#h=400&imgdii=Trjr1WMKZ5ug_M:&tbnh=186&tbnw=149',
    )
    const expected = 'https://example.com/wiki/Angelus_Novus'

    expect(unwrapGoogle(value)).toBe(expected)
  })

  it('should return undefined for an image result that names no url', () => {
    const value = new URL('https://www.google.com/imgres?q=albert+einstein&tbm=isch')

    expect(unwrapGoogle(value)).toBeUndefined()
  })

  it('should return undefined for the image result params on another path', () => {
    const value = new URL('https://www.google.com/search?imgrefurl=https%3A%2F%2Fexample.com%2F')

    expect(unwrapGoogle(value)).toBeUndefined()
  })
})
