import { describe, expect, it } from 'bun:test'
import { unwrapInvisionEmbed } from './invisionEmbed.js'

describe('unwrapInvisionEmbed', () => {
  it('should extract an unencoded page', () => {
    const value = new URL(
      'https://example.com/index.php?app=core&module=system&controller=embed&url=https://www.facebook.com/photo.php?fbid=248186328697710',
    )
    const expected = 'https://www.facebook.com/photo.php?fbid=248186328697710'

    expect(unwrapInvisionEmbed(value)).toBe(expected)
  })

  it('should extract the page under a folder', () => {
    const value = new URL(
      'https://www.example.com/forum/index.php?app=core&module=system&controller=embed&url=https://twitter.com/example/status/1354767803472089088',
    )
    const expected = 'https://twitter.com/example/status/1354767803472089088'

    expect(unwrapInvisionEmbed(value)).toBe(expected)
  })

  it('should extract the page without the script name', () => {
    const value = new URL(
      'https://example.com/?app=core&module=system&controller=embed&url=https://twitter.com/example/status/1354767803472089088',
    )
    const expected = 'https://twitter.com/example/status/1354767803472089088'

    expect(unwrapInvisionEmbed(value)).toBe(expected)
  })

  it('should extract the page under a folder without the script name', () => {
    const value = new URL(
      'https://www.example.com/community/?app=core&module=system&controller=embed&url=https://twitter.com/example/status/1354767803472089088',
    )
    const expected = 'https://twitter.com/example/status/1354767803472089088'

    expect(unwrapInvisionEmbed(value)).toBe(expected)
  })

  it('should extract the page under a forum folder without the script name', () => {
    const value = new URL(
      'https://www.example.com/forum/?app=core&module=system&controller=embed&url=https://www.facebook.com/example/videos/248186328697710/',
    )
    const expected = 'https://www.facebook.com/example/videos/248186328697710/'

    expect(unwrapInvisionEmbed(value)).toBe(expected)
  })

  it('should decode an encoded ampersand of the page', () => {
    const value = new URL(
      'https://example.com/index.php?app=core&module=system&controller=embed&url=https://x.com/example/status/1937390631250190738?t=bcEFsHnonVm7Vl9kj4fiZw%26s=19',
    )
    const expected =
      'https://x.com/example/status/1937390631250190738?t=bcEFsHnonVm7Vl9kj4fiZw&s=19'

    expect(unwrapInvisionEmbed(value)).toBe(expected)
  })

  it('should return undefined without a page', () => {
    const value = new URL('https://example.com/index.php?app=core&module=system&controller=embed')

    expect(unwrapInvisionEmbed(value)).toBeUndefined()
  })

  it('should return undefined for a path on the community itself', () => {
    const value = new URL(
      'https://example.com/index.php?app=core&module=system&controller=embed&url=/topic/1-test/',
    )

    expect(unwrapInvisionEmbed(value)).toBeUndefined()
  })

  it('should return undefined for another controller', () => {
    const value = new URL(
      'https://example.com/index.php?app=core&module=system&controller=redirect&url=https://example.org/post',
    )

    expect(unwrapInvisionEmbed(value)).toBeUndefined()
  })

  it('should return undefined for another module', () => {
    const value = new URL(
      'https://example.com/index.php?app=core&module=widgets&controller=embed&url=https://example.org/post',
    )

    expect(unwrapInvisionEmbed(value)).toBeUndefined()
  })

  it('should return undefined for another app', () => {
    const value = new URL(
      'https://example.com/index.php?app=forums&module=system&controller=embed&url=https://example.org/post',
    )

    expect(unwrapInvisionEmbed(value)).toBeUndefined()
  })

  it('should return undefined for an embed controller of another site', () => {
    const value = new URL(
      'https://example.com/index.php?controller=embed&url=https://example.org/post',
    )

    expect(unwrapInvisionEmbed(value)).toBeUndefined()
  })

  it('should return undefined for the route params on another script', () => {
    const value = new URL(
      'https://example.com/share.php?app=core&module=system&controller=embed&url=https://example.org/post',
    )

    expect(unwrapInvisionEmbed(value)).toBeUndefined()
  })
})
