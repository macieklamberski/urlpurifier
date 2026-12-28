import { describe, expect, it } from 'bun:test'
import { unwrapXenforoLinkProxy } from './xenforoLinkProxy.js'

describe('unwrapXenforoLinkProxy', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?link=https%3A%2F%2Fcreativecommons.org%2Flicenses%2Fby-nc%2F4.0%2F&hash=041dd60e248c4f9af0dba47e9344645d',
    )
    const expected = 'https://creativecommons.org/licenses/by-nc/4.0/'

    expect(unwrapXenforoLinkProxy(value)).toBe(expected)
  })

  it('should extract the target after a doubled slash', () => {
    const value = new URL(
      'https://www.example.com//proxy.php?link=https%3A%2F%2Fgithub.com%2FMediaPortal%2FMediaPortal-1%2Freleases&hash=20d7b3ed7eb575a0a12a85c37f5caba2',
    )
    const expected = 'https://github.com/MediaPortal/MediaPortal-1/releases'

    expect(unwrapXenforoLinkProxy(value)).toBe(expected)
  })

  it('should keep the link fragment', () => {
    const value = new URL(
      'https://www.example.com/forum/proxy.php?link=https%3A%2F%2Fexample.org%2Fpost&hash=77a87fbfcf81d639ae1de4b9fe3ccf86#comments',
    )
    const expected = 'https://example.org/post#comments'

    expect(unwrapXenforoLinkProxy(value)).toBe(expected)
  })

  it('should return undefined without a signature', () => {
    const value = new URL('https://www.example.com/proxy.php?link=https%3A%2F%2Fexample.org%2Fpost')

    expect(unwrapXenforoLinkProxy(value)).toBeUndefined()
  })

  it('should return undefined for a target that is no url', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?link=members&hash=77a87fbfcf81d639ae1de4b9fe3ccf86',
    )

    expect(unwrapXenforoLinkProxy(value)).toBeUndefined()
  })
})
