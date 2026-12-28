import { describe, expect, it } from 'bun:test'
import { unwrapFtImage } from './ftImage.js'

describe('unwrapFtImage', () => {
  it('should extract an encoded source', () => {
    const value = new URL(
      'https://images.ft.com/v3/image/raw/https%3A%2F%2Fd1e00ek4ebabms.cloudfront.net%2Fproduction%2F4a6f4b49-10d4-46bc-92ff-13a873dc001f.jpg?dpr=1&fit=scale-down&quality=highest&source=next-article&width=700',
    )
    const expected =
      'https://d1e00ek4ebabms.cloudfront.net/production/4a6f4b49-10d4-46bc-92ff-13a873dc001f.jpg'

    expect(unwrapFtImage(value)).toBe(expected)
  })

  it('should extract an unencoded source and drop the options in the query', () => {
    const value = new URL(
      'https://www.ft.com/__origami/service/image/v2/images/raw/http://prod-upp-image-read.ft.com/f23c3cde-7423-11ea-95fe-fcd274e920ca?source=next&fit=scale-down&quality=highest&width=1440',
    )
    const expected = 'http://prod-upp-image-read.ft.com/f23c3cde-7423-11ea-95fe-fcd274e920ca'

    expect(unwrapFtImage(value)).toBe(expected)
  })

  it('should return undefined for a source named by its id', () => {
    const value = new URL(
      'https://www.ft.com/__origami/service/image/v2/images/raw/ftcms:f23c3cde-7423-11ea-95fe-fcd274e920ca?source=next',
    )

    expect(unwrapFtImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://www.ft.com/content/raw/https://d1e00ek4ebabms.cloudfront.net/production/4a6f4b49.jpg',
    )

    expect(unwrapFtImage(value)).toBeUndefined()
  })
})
