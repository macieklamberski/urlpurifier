import { describe, expect, it } from 'bun:test'
import { unwrapMyspaceShare } from './myspaceShare.js'

describe('unwrapMyspaceShare', () => {
  it('should extract the page', () => {
    const value = new URL(
      'https://www.myspace.com/index.cfm?fuseaction=postto&t=A%20Disappearance%20of%20Crows&u=http%3A//www.example.com/node/207',
    )
    const expected = 'http://www.example.com/node/207'

    expect(unwrapMyspaceShare(value)).toBe(expected)
  })

  it('should match the action in any case', () => {
    const value = new URL(
      'http://www.myspace.com/index.cfm?fuseaction=postTo&u=http%3A%2F%2Fwww.example.com%2Fpost',
    )
    const expected = 'http://www.example.com/post'

    expect(unwrapMyspaceShare(value)).toBe(expected)
  })

  it('should return undefined for a page held only in the title', () => {
    const value = new URL(
      'https://www.myspace.com/index.cfm?fuseaction=postto&t=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapMyspaceShare(value)).toBeUndefined()
  })

  it('should return undefined for another action', () => {
    const value = new URL(
      'http://www.myspace.com/index.cfm?fuseaction=user.viewprofile&u=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapMyspaceShare(value)).toBeUndefined()
  })

  it('should return undefined for a link without an action', () => {
    const value = new URL('http://www.myspace.com/index.cfm?u=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapMyspaceShare(value)).toBeUndefined()
  })

  it('should return undefined for the action on another path', () => {
    const value = new URL(
      'http://www.myspace.com/home.cfm?fuseaction=postto&u=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapMyspaceShare(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'http://www.example.org/index.cfm?fuseaction=postto&u=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapMyspaceShare(value)).toBeUndefined()
  })
})
