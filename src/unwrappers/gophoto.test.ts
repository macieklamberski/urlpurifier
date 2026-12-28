import { describe, expect, it } from 'bun:test'
import { unwrapGophoto } from './gophoto.js'

describe('unwrapGophoto', () => {
  it('should extract the source', () => {
    const value = new URL(
      'http://www.gophoto.it/view.php?i=http://example.com/wp-content/uploads/2013/05/shutterstock_55604686.jpg',
    )
    const expected = 'http://example.com/wp-content/uploads/2013/05/shutterstock_55604686.jpg'

    expect(unwrapGophoto(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'http://www.gophoto.it/view.php?i=http://example.com/wp-content/uploads/2013/05/shutterstock_55604686.jpg#top',
    )
    const expected = 'http://example.com/wp-content/uploads/2013/05/shutterstock_55604686.jpg'

    expect(unwrapGophoto(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('http://www.gophoto.it/view.php')

    expect(unwrapGophoto(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('http://www.gophoto.it/other.php?i=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapGophoto(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('https://example.org/view.php?i=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapGophoto(value)).toBeUndefined()
  })
})
