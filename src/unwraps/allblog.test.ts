import { describe, expect, it } from 'bun:test'
import { unwrapAllblog } from './allblog.js'

describe('unwrapAllblog', () => {
  it('should extract the target after the post id', () => {
    const value = new URL(
      'http://link.allblog.net/9376153/http://blog.example.com/yang456/140049328619',
    )
    const expected = 'http://blog.example.com/yang456/140049328619'

    expect(unwrapAllblog(value)).toBe(expected)
  })

  it('should extract a target with a single-slash scheme', () => {
    const value = new URL('http://link.allblog.net/6598739/http:/blog.example.com/819')
    const expected = 'http:/blog.example.com/819'

    expect(unwrapAllblog(value)).toBe(expected)
  })

  it('should return undefined for a target without a scheme', () => {
    const value = new URL('http://link.allblog.net/9376153/blog.example.com/yang456')

    expect(unwrapAllblog(value)).toBeUndefined()
  })

  it('should return undefined for a path without a post id', () => {
    const value = new URL('http://link.allblog.net/post/http://blog.example.com/yang456')

    expect(unwrapAllblog(value)).toBeUndefined()
  })

  it('should return undefined for a post id deeper in the path', () => {
    const value = new URL('http://link.allblog.net/post/9376153/http://blog.example.com/yang456')

    expect(unwrapAllblog(value)).toBeUndefined()
  })

  it('should return undefined for the path on another host', () => {
    const value = new URL('http://example.com/9376153/http://blog.example.com/yang456')

    expect(unwrapAllblog(value)).toBeUndefined()
  })

  // Constructed: no link in the walk carries an encoded target.
  const encodedValues = [
    'http://link.allblog.net/9376153/http%3A%2F%2Fblog.example.com%2Fyang456%2F140049328619',
    'http://link.allblog.net/9376153/http%253A%252F%252Fblog.example.com%252Fyang456%252F140049328619',
  ]

  it.each(encodedValues)('should decode an encoded target after the post id in %s', (value) => {
    const expected = 'http://blog.example.com/yang456/140049328619'

    expect(unwrapAllblog(new URL(value))).toBe(expected)
  })

  it('should decode an encoded target with its colon left raw', () => {
    const value = new URL(
      'http://link.allblog.net/9376153/http:%2F%2Fblog.example.com%2Fyang456%2F140049328619',
    )
    const expected = 'http://blog.example.com/yang456/140049328619'

    expect(unwrapAllblog(value)).toBe(expected)
  })

  it('should keep the link query after a target with its colon alone encoded', () => {
    const value = new URL('http://link.allblog.net/9376153/https%3A//blog.example.com/yang456?q=1')
    const expected = 'https://blog.example.com/yang456?q=1'

    expect(unwrapAllblog(value)).toBe(expected)
  })
})
