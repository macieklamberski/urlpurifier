import { describe, expect, it } from 'bun:test'
import { unwrapStitcher } from './stitcher.js'

describe('unwrapStitcher', () => {
  it('should extract a raw target beside the app link', () => {
    const value = new URL(
      'https://listen.stitcher.com/yvap/?af_dp=stitcher://show/177327&af_web_dp=https://www.example.com/show/177327&deep_link_value=stitcher://show/177327',
    )
    const expected = 'https://www.example.com/show/177327'

    expect(unwrapStitcher(value)).toBe(expected)
  })

  it('should extract a percent-encoded target', () => {
    const value = new URL(
      'https://listen.stitcher.com/yvap/?af_dp=stitcher%3A%2F%2Fshow%2F453507&af_web_dp=https%3A%2F%2Fwww.example.com%2Fshow%2F453507',
    )
    const expected = 'https://www.example.com/show/453507'

    expect(unwrapStitcher(value)).toBe(expected)
  })

  it('should return undefined for a link that holds only the app link', () => {
    const value = new URL('https://listen.stitcher.com/yvap/?af_dp=stitcher://show/177327')

    expect(unwrapStitcher(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'https://listen.stitcher.com/show/?af_web_dp=https://www.example.com/show/177327',
    )

    expect(unwrapStitcher(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://example.org/yvap/?af_web_dp=https://www.example.com/show/177327')

    expect(unwrapStitcher(value)).toBeUndefined()
  })
})
