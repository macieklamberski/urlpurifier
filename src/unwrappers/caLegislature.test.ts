import { describe, expect, it } from 'bun:test'
import { unwrapCaLegislature } from './caLegislature.js'

describe('unwrapCaLegislature', () => {
  it('should extract target from url param', () => {
    const value = new URL(
      'https://lcmspubcontact.lc.ca.gov/PublicLCMS/LinkTracking.php?id=1015399&eaid=113280&url=https%3A%2F%2Fwww.example.com%2Fnews%2Flocal%2Farticle311843404.html&tid=AD1C965837823',
    )
    const expected = 'https://www.example.com/news/local/article311843404.html'

    expect(unwrapCaLegislature(value)).toBe(expected)
  })

  it('should keep the percent-encoded query of the target', () => {
    const value = new URL(
      'https://lcmspubcontact.lc.ca.gov/PublicLCMS/LinkTracking.php?id=1079722&eaid=121510&url=https%3A%2F%2Fleginfo.legislature.ca.gov%2Ffaces%2FbillNavClient.xhtml%3Fbill_id%3D202520260SB1305&tid=AD1C1113299191',
    )
    const expected =
      'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB1305'

    expect(unwrapCaLegislature(value)).toBe(expected)
  })

  it('should extract a raw target with no other params', () => {
    const value = new URL(
      'https://lcmspubcontact.lc.ca.gov/PublicLCMS/LinkTracking.php?url=https://example.com',
    )
    const expected = 'https://example.com'

    expect(unwrapCaLegislature(value)).toBe(expected)
  })

  it('should return undefined for a mailto target', () => {
    const value = new URL(
      'https://lcmspubcontact.lc.ca.gov/PublicLCMS/LinkTracking.php?id=500783&eaid=380058&url=mailto%3Asenator.wiener%40senate.ca.gov&tid=SD11C952343734',
    )

    expect(unwrapCaLegislature(value)).toBeUndefined()
  })

  it('should return undefined for another path on the same host', () => {
    const value = new URL(
      'https://lcmspubcontact.lc.ca.gov/PublicLCMS/ContactPopup.php?url=https%3A%2F%2Fexample.org%2F',
    )

    expect(unwrapCaLegislature(value)).toBeUndefined()
  })

  it('should return undefined for another lc.ca.gov host', () => {
    const value = new URL(
      'https://calegislation.lc.ca.gov/PublicLCMS/LinkTracking.php?url=https%3A%2F%2Fexample.org%2F',
    )

    expect(unwrapCaLegislature(value)).toBeUndefined()
  })

  it('should return undefined when url param is missing', () => {
    const value = new URL(
      'https://lcmspubcontact.lc.ca.gov/PublicLCMS/LinkTracking.php?id=1079722&eaid=121510&tid=AD1C1113299191',
    )

    expect(unwrapCaLegislature(value)).toBeUndefined()
  })
})
