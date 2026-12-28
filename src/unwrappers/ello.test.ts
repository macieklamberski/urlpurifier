import { describe, expect, it } from 'bun:test'
import { unwrapEllo } from './ello.js'

describe('unwrapEllo', () => {
  it('should extract the target', () => {
    const value = new URL('https://o.ello.co/https://www.example.com/post?page=2')
    const expected = 'https://www.example.com/post?page=2'

    expect(unwrapEllo(value)).toBe(expected)
  })

  it('should extract a target with one slash after its scheme', () => {
    const value = new URL('https://o.ello.co/http:/www.example.com/')
    const expected = 'http:/www.example.com/'

    expect(unwrapEllo(value)).toBe(expected)
  })

  it('should return undefined for the root', () => {
    const value = new URL('https://o.ello.co/')

    expect(unwrapEllo(value)).toBeUndefined()
  })

  it('should return undefined for a path that holds no url', () => {
    const value = new URL('https://o.ello.co/favicon.ico')

    expect(unwrapEllo(value)).toBeUndefined()
  })

  it('should return undefined for a target below another path', () => {
    const value = new URL('https://o.ello.co/x/https://www.example.com/post')

    expect(unwrapEllo(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://ello.co/https://www.example.com/post')

    expect(unwrapEllo(value)).toBeUndefined()
  })
})
