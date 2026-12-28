import { describe, expect, it } from 'bun:test'
import { unwrapSapoImage } from './sapoImage.js'

describe('unwrapSapoImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://thumbs.web.sapo.io/?pic=http%3A%2F%2Fimgs.sapo.pt%2Fgfx%2F483843.gif&W=555&H=390',
    )
    const expected = 'http://imgs.sapo.pt/gfx/483843.gif'

    expect(unwrapSapoImage(value)).toBe(expected)
  })

  it('should extract the source beside an error image', () => {
    const value = new URL(
      'https://thumbs.web.sapo.io/?pic=http://jn.sapo.pt/2008/04/14/15983622.jpg&H=250&W=250&errorpic=http://jn.sapo.pt/images/lusomundo/jn/errorpic.gif',
    )
    const expected = 'http://jn.sapo.pt/2008/04/14/15983622.jpg'

    expect(unwrapSapoImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://thumbs.web.sapo.io/?pic=http%3A%2F%2Fimgs.sapo.pt%2Fgfx%2F483843.gif&W=555&H=390#top',
    )
    const expected = 'http://imgs.sapo.pt/gfx/483843.gif'

    expect(unwrapSapoImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://thumbs.web.sapo.io/?W=555&H=390')

    expect(unwrapSapoImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://thumbs.web.sapo.io/other?pic=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapSapoImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('https://example.org/?pic=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapSapoImage(value)).toBeUndefined()
  })
})
