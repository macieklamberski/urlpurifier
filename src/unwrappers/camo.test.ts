import { describe, expect, it } from 'bun:test'
import { unwrapCamo } from './camo.js'

describe('unwrapCamo', () => {
  it('should decode a hex source', () => {
    const value = new URL(
      'https://camo.githubusercontent.com/bf28700ece9158deca5f3bb4953d39d3f5fce6cd/687474703a2f2f7777772e6578616d706c652e636f6d2f6173736574732f73637265656e73686f742e706e67',
    )
    const expected = 'http://www.example.com/assets/screenshot.png'

    expect(unwrapCamo(value)).toBe(expected)
  })

  it('should decode a hex source after a 64-digit signature', () => {
    const value = new URL(
      'https://camo.githubusercontent.com/efcf70acc9b360a1dfbb0a1e22bf7928f651e0a239bc50b7c410f89be3659de9/68747470733a2f2f612e6673646e2e636f6d2f636f6e2f6170702f73662d646f776e6c6f61642d627574746f6e',
    )
    const expected = 'https://a.fsdn.com/con/app/sf-download-button'

    expect(unwrapCamo(value)).toBe(expected)
  })

  it('should keep a percent escape of the source', () => {
    const value = new URL(
      'https://camo.githubusercontent.com/bf28700ece9158deca5f3bb4953d39d3f5fce6cd/68747470733a2f2f696d672e736869656c64732e696f2f62616467652f61253230622d632e737667',
    )
    const expected = 'https://img.shields.io/badge/a%20b-c.svg'

    expect(unwrapCamo(value)).toBe(expected)
  })

  it('should decode a letter of the source written in two bytes', () => {
    const value = new URL(
      'https://camo.githubusercontent.com/bf28700ece9158deca5f3bb4953d39d3f5fce6cd/68747470733a2f2f6578616d706c652e636f6d2fc3b32e706e67',
    )
    const expected = 'https://example.com/ó.png'

    expect(unwrapCamo(value)).toBe(expected)
  })

  it('should extract a source in the url param', () => {
    const value = new URL(
      'https://camo.nodebb.org/a667fbf75680c668d8cda228f52cd15011aee529?url=https%3A%2F%2Fi.imgur.com%2FH5rOADX.png',
    )
    const expected = 'https://i.imgur.com/H5rOADX.png'

    expect(unwrapCamo(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://camo.nodebb.org/a667fbf75680c668d8cda228f52cd15011aee529?url=https%3A%2F%2Fi.imgur.com%2FH5rOADX.png#top',
    )
    const expected = 'https://i.imgur.com/H5rOADX.png'

    expect(unwrapCamo(value)).toBe(expected)
  })

  it('should return undefined for a signature alone', () => {
    const value = new URL(
      'https://camo.githubusercontent.com/bf28700ece9158deca5f3bb4953d39d3f5fce6cd',
    )

    expect(unwrapCamo(value)).toBeUndefined()
  })

  it('should return undefined for a hex source cut in the middle of a byte', () => {
    const value = new URL(
      'https://camo.githubusercontent.com/bf28700ece9158deca5f3bb4953d39d3f5fce6cd/687474703a2f2f7777772e6578616d706c652e636f6d2',
    )

    expect(unwrapCamo(value)).toBeUndefined()
  })

  it('should return undefined for a path without a signature', () => {
    const value = new URL('https://camo.nodebb.org/status?url=https%3A%2F%2Fi.imgur.com%2Fa.png')

    expect(unwrapCamo(value)).toBeUndefined()
  })
})
