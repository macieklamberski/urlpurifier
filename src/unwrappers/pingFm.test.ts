import { describe, expect, it } from 'bun:test'
import { unwrapPingFm } from './pingFm.js'

describe('unwrapPingFm', () => {
  it('should extract the page', () => {
    const value = new URL(
      'http://ping.fm/ref/?link=http%3A//www.example.com/node/207&title=A%20Disappearance%20of%20Crows&body=Suddenly%20we%20only%20have%20one',
    )
    const expected = 'http://www.example.com/node/207'

    expect(unwrapPingFm(value)).toBe(expected)
  })

  it('should extract the page without the trailing slash', () => {
    const value = new URL('http://ping.fm/ref?link=http%3A//www.example.com/about&title=About')
    const expected = 'http://www.example.com/about'

    expect(unwrapPingFm(value)).toBe(expected)
  })

  it('should return undefined for a page held only in the body', () => {
    const value = new URL('http://ping.fm/ref/?title=About&body=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapPingFm(value)).toBeUndefined()
  })

  it('should return undefined for a path below the form', () => {
    const value = new URL('http://ping.fm/ref/x?link=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapPingFm(value)).toBeUndefined()
  })

  it('should return undefined for the form below another path', () => {
    const value = new URL('http://ping.fm/x/ref/?link=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapPingFm(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/ref/?link=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapPingFm(value)).toBeUndefined()
  })
})
