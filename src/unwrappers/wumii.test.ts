import { describe, expect, it } from 'bun:test'
import { unwrapWumii } from './wumii.js'

describe('unwrapWumii', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://app.wumii.com/ext/redirect.htm?url=http%3A%2F%2Fwww.example.com%2F19409.html&from=http%3A%2F%2Fwww.example.com%2F20011.html',
    )
    const expected = 'http://www.example.com/19409.html'

    expect(unwrapWumii(value)).toBe(expected)
  })

  it('should extract the target of a path without an extension', () => {
    const value = new URL(
      'http://app.wumii.com/ext/redirect?url=http%3A%2F%2Fwww.example.com%2Fposts%2F11923&from=http%3A%2F%2Fwww.example.com%2Fposts%2F12001',
    )
    const expected = 'http://www.example.com/posts/11923'

    expect(unwrapWumii(value)).toBe(expected)
  })

  it('should extract the target on the main site', () => {
    const value = new URL(
      'http://www.wumii.com/ext/redirect.htm?url=http%3A%2F%2Fwww.example.com%2F2009%2F04%2F26%2Foled-wall.html&from=http%3A%2F%2Fwww.example.com%2F2011%2F01%2F29%2Fpost-8.html',
    )
    const expected = 'http://www.example.com/2009/04/26/oled-wall.html'

    expect(unwrapWumii(value)).toBe(expected)
  })

  it('should return undefined for a page held only in from', () => {
    const value = new URL(
      'http://app.wumii.com/ext/redirect.htm?from=http%3A%2F%2Fwww.example.com%2F20011.html',
    )

    expect(unwrapWumii(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('http://app.wumii.com/ext/widget.htm?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapWumii(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'http://www.example.org/ext/redirect.htm?url=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapWumii(value)).toBeUndefined()
  })
})
