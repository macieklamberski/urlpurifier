import { describe, expect, it } from 'bun:test'
import { unwrapQwantImage } from './qwantImage.js'

describe('unwrapQwantImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://s1.qwant.com/thumbr/0x0/a/7/984f5dccaeb4472c2cc03bcd0c9407/b_1_q_0_p_0.jpg?u=http%3A%2F%2Fexample.com%2FSamsung_PCIe.jpg&q=0&b=1&p=0&a=1',
    )
    const expected = 'http://example.com/Samsung_PCIe.jpg'

    expect(unwrapQwantImage(value)).toBe(expected)
  })

  it('should extract the source from another server', () => {
    const value = new URL(
      'https://s7.qwant.com/thumbr/474x268/c/5/ac51cfd07b27fadee7ffcc4c5db87627b9c7ca1bdc9bbb546826a37fdc41e6/photo.jpg?u=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapQwantImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://s1.qwant.com/thumbr/0x0/a/7/984f5dccaeb4472c2cc03bcd0c9407/b_1_q_0_p_0.jpg?u=http%3A%2F%2Fexample.com%2FSamsung_PCIe.jpg&q=0&b=1&p=0&a=1#top',
    )
    const expected = 'http://example.com/Samsung_PCIe.jpg'

    expect(unwrapQwantImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL(
      'https://s1.qwant.com/thumbr/0x0/a/7/984f5dccaeb4472c2cc03bcd0c9407/b_1_q_0_p_0.jpg',
    )

    expect(unwrapQwantImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://www.qwant.com/?q=photo&u=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapQwantImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL(
      'https://s1.example.org/thumbr/0x0/a/7/984f/b.jpg?u=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapQwantImage(value)).toBeUndefined()
  })
})
