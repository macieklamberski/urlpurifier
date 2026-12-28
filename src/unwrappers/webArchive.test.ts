import { describe, expect, it } from 'bun:test'
import { purifyUrl } from '../clean.js'
import { unwrapWebArchive } from './webArchive.js'

const modifierUrls = [
  'https://web.archive.org/web/20240101120000id_/https://example.com/page',
  'https://web.archive.org/web/20240101120000if_/https://example.com/page',
  'https://web.archive.org/web/20240101120000mp_/https://example.com/page',
  'https://web.archive.org/web/20240101120000fw_/https://example.com/page',
  'https://web.archive.org/web/20240101120000oe_/https://example.com/page',
  'https://web.archive.org/web/20240101120000im_/https://example.com/page',
  'https://web.archive.org/web/20240101120000js_/https://example.com/page',
  'https://web.archive.org/web/20240101120000cs_/https://example.com/page',
]

const hostUrls = [
  'https://replay.web.archive.org/20240101120000/https://example.com/page',
  'https://web.archive.org/20240101120000/https://example.com/page',
]

const looseDateUrls = [
  'https://web.archive.org/web/*/https://example.com/page',
  'https://web.archive.org/web/1/https://example.com/page',
  'https://web.archive.org/web/2024/https://example.com/page',
  'https://web.archive.org/web/2024/https%3A%2F%2Fexample.com%2Fpage',
  'https://web.archive.org/web/2024*/https://example.com/page',
  'https://web.archive.org/web/2024010112000/https://example.com/page',
  'https://web.archive.org/*/https://example.com/page',
  'https://web.archive.org/2012*/https://example.com/page',
  'https://web.archive.org/web/1if_/https://example.com/page',
  'https://web.archive.org/web/2012id_/https://example.com/page',
  'https://web.archive.org/web/20240101id_/https%3A%2F%2Fexample.com%2Fpage',
]

const wrappedUrls = [
  'https://web.archive.org/2012*/',
  'https://web.archive.org/2012/https://example.com/page', // Wayback answers 404
  'https://web.archive.org/web/20240101id_/',
  'https://web.archive.org/web/20240101xx_/https://example.com/page',
]

const rootUrls = [
  'https://web.archive.org/https://example.com/page',
  'https://web.archive.org/https%3A%2F%2Fexample.com%2Fpage',
]

const prefixListUrls = [
  'https://web.archive.org/web/*/https://example.com/files/*',
  'https://web.archive.org/web/2024*/https://example.com/files/*',
  'https://web.archive.org/web/20240101120000*/https://example.com/files/*',
  'https://web.archive.org/web/*/example.com/files*',
  'https://web.archive.org/web/*/https://example.com/files?id=*',
  'https://web.archive.org/*/https://example.com/files/*',
  'https://web.archive.org/2012*/https://example.com/files/*',
  'https://web.archive.org/web/*/example.com/files/*?utm_source=example.com',
]

const archiveItUrls = [
  'https://wayback.archive-it.org/23504/20240101120000/https://example.com/page',
  'https://wayback.archive-it.org/org-1234/20240101120000/https://example.com/page',
  'https://wayback.archive-it.org/all/20240101120000/https://example.com/page',
  'https://wayback.archive-it.org/23504/20240101120000mp_/https://example.com/page',
]

const prefixedUrls = [
  'https://web.archive.org/x/web/20240101120000/https://example.com/page',
  'https://replay.web.archive.org/x/20240101120000/https://example.com/page',
  'https://wayback.archive-it.org/x/23504/20240101120000/https://example.com/page',
  'https://web.archive.org/x/https://example.com/page',
  'https://web.archive.org/x/2012*/https://example.com/page',
]

describe('unwrapWebArchive', () => {
  it('should repair a target the CMS spaced after its scheme', () => {
    const value =
      'https://web.archive.org/web/20200101000000/http://%20https://www.example.com/page'
    const expected = 'https://www.example.com/page'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(expected)
  })

  it('should extract original URL from snapshot path', () => {
    const value = new URL(
      'https://web.archive.org/web/20240101120000/https%3A%2F%2Fexample.com%2Farticle',
    )
    const expected = 'https://example.com/article'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should extract original URL from snapshot path on the www. host', () => {
    const value = new URL('https://www.archive.org/web/20240101120000/https://example.com/post')
    const expected = 'https://example.com/post'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should keep the query string and fragment of an unencoded target', () => {
    const value = new URL(
      'https://web.archive.org/web/20240101120000/https://example.com/a?id=5#section',
    )
    const expected = 'https://example.com/a?id=5#section'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should accept the wildcard suffix on the timestamp', () => {
    const value = new URL(
      'https://web.archive.org/web/20240101120000*/https%3A%2F%2Fexample.com%2Fpage',
    )
    const expected = 'https://example.com/page'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should keep the wrapper when the timestamp has more than 14 digits', () => {
    const value = 'https://web.archive.org/web/202401011200000/https://example.com/page'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should return undefined for non-archive.org hosts', () => {
    const value = new URL('https://example.com/web/20240101120000/https%3A%2F%2Fother.com')

    expect(unwrapWebArchive(value)).toBeUndefined()
  })

  it('should keep the wrapper when encoded URL has malformed percent escapes', () => {
    const value = 'https://web.archive.org/web/20240101120000/bad%ZZ'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it.each(modifierUrls)('should extract the target from %s', (value) => {
    const expected = 'https://example.com/page'

    expect(unwrapWebArchive(new URL(value))).toBe(expected)
  })

  it.each(hostUrls)('should extract the target from %s', (value) => {
    const expected = 'https://example.com/page'

    expect(unwrapWebArchive(new URL(value))).toBe(expected)
  })

  it.each(archiveItUrls)('should extract the target from %s', (value) => {
    const expected = 'https://example.com/page'

    expect(unwrapWebArchive(new URL(value))).toBe(expected)
  })

  it('should extract the target from a latest snapshot path without a timestamp', () => {
    const value = new URL('https://web.archive.org/web/https://example.com/page')
    const expected = 'https://example.com/page'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should add the http scheme to a latest snapshot target stored without one', () => {
    const value = new URL('https://web.archive.org/web/www.example.com/article/865611356/')
    const expected = 'http://www.example.com/article/865611356/'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should add the http scheme to a snapshot target stored without one', () => {
    const value = new URL(
      'https://web.archive.org/web/20160930144425/www.example.com/temp/chess.pov',
    )
    const expected = 'http://www.example.com/temp/chess.pov'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should add the http scheme to a replay target stored without one', () => {
    const value = new URL(
      'https://web.archive.org/20021217021438/www.example.com/arabic/history/history_uae.asp',
    )
    const expected = 'http://www.example.com/arabic/history/history_uae.asp'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should keep the wrapper for a Wayback path with no dot in its first segment', () => {
    const value = 'https://web.archive.org/web/sitemap/example.com/'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should keep the wrapper for the Wayback search form', () => {
    const value =
      'https://web.archive.org/web/form-submit.jsp?type=prefixquery&url=http://example.com/'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should keep the wrapper for the old Wayback home page', () => {
    const value = 'https://archive.org/web/web.php'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should keep the wrapper for a relative image snapshot', () => {
    const value = 'https://web.archive.org/web/20070220192932im_/dk46.jpg'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should add the http scheme to a host with a php label', () => {
    const value = new URL('https://web.archive.org/web/20160930144425/www.php.net/manual/')
    const expected = 'http://www.php.net/manual/'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should keep the wrapper for a mailto target', () => {
    const value = 'https://web.archive.org/web/20240101120000/mailto:info@example.com'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should keep the query string and fragment of an Archive-It target', () => {
    const value = new URL(
      'https://wayback.archive-it.org/23504/20240101120000/https://example.com/a?id=5#section',
    )
    const expected = 'https://example.com/a?id=5#section'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it.each(looseDateUrls)('should extract the target from %s', (value) => {
    const expected = 'https://example.com/page'

    expect(unwrapWebArchive(new URL(value))).toBe(expected)
  })

  it.each(rootUrls)('should extract the target from %s', (value) => {
    const expected = 'https://example.com/page'

    expect(unwrapWebArchive(new URL(value))).toBe(expected)
  })

  it('should add the http scheme to a partial date target stored without one', () => {
    const value = new URL('https://web.archive.org/web/2012/www.example.com/news/')
    const expected = 'http://www.example.com/news/'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it.each(prefixListUrls)('should return undefined for a list of captures: %s', (value) => {
    expect(unwrapWebArchive(new URL(value))).toBeUndefined()
  })

  it('should unwrap a calendar whose target is another calendar', () => {
    const value = new URL(
      'https://web.archive.org/web/*/https://web.archive.org/web/*/https://example.com/page',
    )
    const expected = 'https://web.archive.org/web/*/https://example.com/page'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should keep the closing star of a target outside a calendar', () => {
    const value = new URL('https://web.archive.org/web/2024/https://example.com/wiki/*')
    const expected = 'https://example.com/wiki/*'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should keep the wrapper for the calendar path without a target', () => {
    const value = 'https://web.archive.org/web/*/'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should return undefined for a target without a date whose scheme has one slash', () => {
    const value = new URL('https://web.archive.org/https:/example.com/page')

    expect(unwrapWebArchive(value)).toBeUndefined()
  })

  it('should return undefined for a target without a date on another Wayback host', () => {
    const value = new URL('https://archive.org/https://example.com/page')

    expect(unwrapWebArchive(value)).toBeUndefined()
  })

  it('should add the http scheme to a target behind a partial date with a modifier', () => {
    const value = new URL('https://web.archive.org/web/2012id_/www.example.com/news/')
    const expected = 'http://www.example.com/news/'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it.each(wrappedUrls)('should keep the wrapper for %s', (value) => {
    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should return undefined for an Archive-It collection page', () => {
    const value = new URL('https://wayback.archive-it.org/23504/')

    expect(unwrapWebArchive(value)).toBeUndefined()
  })

  it('should return undefined for the Archive-It path shape on another host', () => {
    const value = new URL('https://web.archive.org/23504/20240101120000/https://example.com/page')

    expect(unwrapWebArchive(value)).toBeUndefined()
  })

  it('should keep the wrapper for a non-http target', () => {
    const value = 'https://web.archive.org/web/20240101120000/ftp://example.com/file'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it.each(prefixedUrls)(
    'should return undefined for a snapshot path under another prefix: %s',
    (value) => {
      expect(unwrapWebArchive(new URL(value))).toBeUndefined()
    },
  )

  it('should extract the target of a Scholar access link', () => {
    const value = new URL(
      'https://scholar.archive.org/work/pzg73yuesjdrlprgamoxvwkeum/access/wayback/https://www.example.com/load_pdf.php?ID_ARTICLE=TRAV_024_0021&download=1',
    )
    const expected = 'https://www.example.com/load_pdf.php?ID_ARTICLE=TRAV_024_0021&download=1'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should extract a percent-encoded target of a Scholar access link', () => {
    const value = new URL(
      'https://scholar.archive.org/work/3vyjt2wj2ndp5egy72xkudeeey/access/wayback/https%3A%2F%2Fwww.example.com%2Fdownload%2F4cc417',
    )
    const expected = 'https://www.example.com/download/4cc417'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should return undefined for the Scholar work page', () => {
    const value = new URL('https://scholar.archive.org/work/pzg73yuesjdrlprgamoxvwkeum')

    expect(unwrapWebArchive(value)).toBeUndefined()
  })

  it('should return undefined for the Scholar access path on another host', () => {
    const value = new URL(
      'https://web.archive.org/work/pzg73yuesjdrlprgamoxvwkeum/access/wayback/https://www.example.com/a.pdf',
    )

    expect(unwrapWebArchive(value)).toBeUndefined()
  })

  it('should drop the query of the snapshot after an encoded target', () => {
    const value = new URL(
      'https://web.archive.org/web/20200101000000/https%3A%2F%2Fexample.com%2Fpage%3Fid%3D7?utm_source=rss',
    )
    const expected = 'https://example.com/page?id=7'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should decode a target encoded twice', () => {
    const value = new URL(
      'https://web.archive.org/web/20200101000000/https%253A%252F%252Fexample.com%252Fpage',
    )
    const expected = 'https://example.com/page'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should keep the query of a target with its colon alone encoded', () => {
    const value = new URL(
      'https://web.archive.org/web/20111107072614/https%3A//www.example.com/cgi-bin/article.cgi?f=/c/a/2011/11/05/BAN51.DTL',
    )
    const expected = 'https://www.example.com/cgi-bin/article.cgi?f=/c/a/2011/11/05/BAN51.DTL'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should keep the fragment the target carries', () => {
    const value = new URL(
      'https://web.archive.org/web/20240101120000id_/https://example.com/page%23top',
    )
    const expected = 'https://example.com/page#top'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should extract the target from a Save Page Now link', () => {
    const value = new URL('https://web.archive.org/save/https://example.com/a?id=5')
    const expected = 'https://example.com/a?id=5'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should extract an encoded target from a Save Page Now link', () => {
    const value = new URL(
      'https://web.archive.org/save/https%3A%2F%2Fexample.com%2Fmagazine%2Farticle%2F',
    )
    const expected = 'https://example.com/magazine/article/'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should extract the target from a Save Page Now embed link', () => {
    const value = new URL('https://web.archive.org/save/_embed/http://example.com/photos/a.jpg')
    const expected = 'http://example.com/photos/a.jpg'

    expect(unwrapWebArchive(value)).toBe(expected)
  })

  it('should keep the wrapper for the Save Page Now form', () => {
    const value = 'https://web.archive.org/save/'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should keep the wrapper for a Save Page Now status page', () => {
    const value = 'https://web.archive.org/save/status/spn2-0a1b2c'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })
})
