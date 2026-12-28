import { describe, expect, it } from 'bun:test'
import { unwrapMailchimpImage } from './mailchimpImage.js'

describe('unwrapMailchimpImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://dim.mcusercontent.com/https/cdn-images.mailchimp.com%2Ficons%2Fsocial-block-v2%2Flight-twitter-48.png?w=44&dpr=2',
    )
    const expected = 'https://cdn-images.mailchimp.com/icons/social-block-v2/light-twitter-48.png'

    expect(unwrapMailchimpImage(value)).toBe(expected)
  })

  it('should keep the scheme of an http source', () => {
    const value = new URL('https://dim.mcusercontent.com/http/www.example.com%2Fphoto.png?w=44')
    const expected = 'http://www.example.com/photo.png'

    expect(unwrapMailchimpImage(value)).toBe(expected)
  })

  it('should keep the encoded query of the source', () => {
    const value = new URL(
      'https://dim.mcusercontent.com/https/www.example.com%2Fphoto.png%3Fv%3D2?w=44',
    )
    const expected = 'https://www.example.com/photo.png?v=2'

    expect(unwrapMailchimpImage(value)).toBe(expected)
  })

  it('should return undefined for an image uploaded to Mailchimp', () => {
    const value = new URL(
      'https://dim.mcusercontent.com/cs/0123456789abcdef/images/01234567-89ab-cdef-0123-456789abcdef.png?w=564&dpr=2',
    )

    expect(unwrapMailchimpImage(value)).toBeUndefined()
  })

  it('should return undefined for the same path on another host', () => {
    const value = new URL(
      'https://dim.mcusercontent.com.example.com/https/www.example.com%2Fphoto.png',
    )

    expect(unwrapMailchimpImage(value)).toBeUndefined()
  })
})
