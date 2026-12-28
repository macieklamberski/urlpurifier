import { describe, expect, it } from 'bun:test'
import { unwrapListingsToLeads } from './listingsToLeads.js'

describe('unwrapListingsToLeads', () => {
  it('should decode the target', () => {
    const value = new URL(
      'http://www.listingstoleads.com/adviewscounterspw.php?Lid=2431498&l=aHR0cDovL3d3dy5leGFtcGxlLmNvbS9qbWludGVy&s=WP-SPW',
    )
    const expected = 'http://www.example.com/jminter'

    expect(unwrapListingsToLeads(value)).toBe(expected)
  })

  it('should decode a target that is percent-encoded inside the base64', () => {
    const value = new URL(
      'https://www.listingstoleads.com/adviewscounterspw.php?Lid=3169243&l=aHR0cCUzQSUyRiUyRnd3dy5leGFtcGxlLmNvbSUyRmxpc3RpbmdzJTJGYXJlYXMlMkY1MjAwMyUyRg==&s=SPW',
    )
    const expected = 'http://www.example.com/listings/areas/52003/'

    expect(unwrapListingsToLeads(value)).toBe(expected)
  })

  it('should decode the target of the flyer counter', () => {
    const value = new URL(
      'http://listingstoleads.com/adviewscounter.php?Lid=TVRrNU5UVXdOQSUzRCUzRA%3D%3D&t=97&s=WP-FLYER&l=aHR0cDovL3d3dy5leGFtcGxlLmNvbS9wcm9wZXJ0eS1zZWFyY2g=',
    )
    const expected = 'http://www.example.com/property-search'

    expect(unwrapListingsToLeads(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('http://www.listingstoleads.com/adviewscounterspw.php?Lid=2431498&s=OH')

    expect(unwrapListingsToLeads(value)).toBeUndefined()
  })

  it('should return undefined for another page of the site', () => {
    const value = new URL(
      'https://www.listingstoleads.com/listing.php?l=aHR0cDovL3d3dy5leGFtcGxlLmNvbS9qbWludGVy',
    )

    expect(unwrapListingsToLeads(value)).toBeUndefined()
  })
})
