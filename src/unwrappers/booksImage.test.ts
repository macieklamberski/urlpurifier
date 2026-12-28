import { describe, expect, it } from 'bun:test'
import { unwrapBooksImage } from './booksImage.js'

describe('unwrapBooksImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://im1.book.com.tw/image/getImage?i=https://www.books.com.tw/img/001/086/26/0010862692.jpg&v=5ef1d9c4&w=348&h=348',
    )
    const expected = 'https://www.books.com.tw/img/001/086/26/0010862692.jpg'

    expect(unwrapBooksImage(value)).toBe(expected)
  })

  it('should extract the source of the older form', () => {
    const value = new URL(
      'http://im2.book.com.tw/exep/lib/image.php?image=http://addons.books.com.tw/G/001/6/0010478486.jpg&width=200&height=280&quality=80',
    )
    const expected = 'http://addons.books.com.tw/G/001/6/0010478486.jpg'

    expect(unwrapBooksImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://im1.book.com.tw/image/getImage?i=https://www.books.com.tw/img/001/086/26/0010862692.jpg&v=5ef1d9c4&w=348&h=348#top',
    )
    const expected = 'https://www.books.com.tw/img/001/086/26/0010862692.jpg'

    expect(unwrapBooksImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://im1.book.com.tw/image/getImage?w=348&h=348')

    expect(unwrapBooksImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://im1.book.com.tw/image/other?i=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapBooksImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL(
      'https://im1.examplebook.com.tw/image/getImage?i=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapBooksImage(value)).toBeUndefined()
  })
})
