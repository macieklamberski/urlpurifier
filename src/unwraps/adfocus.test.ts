import { describe, expect, it } from 'bun:test'
import { unwrapAdfocus } from './adfocus.js'

describe('unwrapAdfocus', () => {
  it('should extract target from url param', () => {
    const value = new URL(
      'https://adfoc.us/serve/sitelinks/?id=271228&url=https://maven.minecraftforge.net/net/minecraftforge/forge/1.18.2-40.2.21/forge-1.18.2-40.2.21-installer.jar',
    )
    const expected =
      'https://maven.minecraftforge.net/net/minecraftforge/forge/1.18.2-40.2.21/forge-1.18.2-40.2.21-installer.jar'

    expect(unwrapAdfocus(value)).toBe(expected)
  })

  it('should extract target from url param on an http link', () => {
    const value = new URL(
      'http://adfoc.us/serve/sitelinks/?id=271228&url=http://files.minecraftforge.net/maven/net/minecraftforge/forge/1.8-11.14.4.1563/forge-1.8-11.14.4.1563-installer.jar',
    )
    const expected =
      'http://files.minecraftforge.net/maven/net/minecraftforge/forge/1.8-11.14.4.1563/forge-1.8-11.14.4.1563-installer.jar'

    expect(unwrapAdfocus(value)).toBe(expected)
  })

  it('should keep the target query that follows the url param', () => {
    const value = new URL(
      'http://adfoc.us/serve/sitelinks/?id=98901&url=https://play.google.com/store/search?q=Pandora&c=apps',
    )
    const expected = 'https://play.google.com/store/search?q=Pandora&c=apps'

    expect(unwrapAdfocus(value)).toBe(expected)
  })

  it('should keep an escape in the target as written', () => {
    const value = new URL(
      'http://adfoc.us/serve/sitelinks/?id=73704&url=http://adf.ly/1686190//rg.to/file/4928967087352978dfb47e812caa5e83/GTA_San_Andreas_v1.03_Proper_%26_Ultimate_Mod.rar.html',
    )
    const expected =
      'http://adf.ly/1686190//rg.to/file/4928967087352978dfb47e812caa5e83/GTA_San_Andreas_v1.03_Proper_%26_Ultimate_Mod.rar.html'

    expect(unwrapAdfocus(value)).toBe(expected)
  })

  it('should decode a target with an encoded scheme', () => {
    const value = new URL(
      'https://adfoc.us/serve/sitelinks/?id=271228&url=https%3A%2F%2Fmaven.minecraftforge.net%2F',
    )
    const expected = 'https://maven.minecraftforge.net/'

    expect(unwrapAdfocus(value)).toBe(expected)
  })

  it('should not read a param whose name ends in url', () => {
    const value = new URL(
      'https://adfoc.us/serve/sitelinks/?id=271228&returnurl=https://example.com/',
    )

    expect(unwrapAdfocus(value)).toBeUndefined()
  })

  it('should return undefined when url param is missing', () => {
    const value = new URL('https://adfoc.us/serve/sitelinks/?id=271228')

    expect(unwrapAdfocus(value)).toBeUndefined()
  })

  it('should return undefined for the link creation api', () => {
    const value = new URL(
      'http://adfoc.us/api/?key=f75fa197488c9a9f3768cfc72a285c17&url=http://www.google.com/',
    )

    expect(unwrapAdfocus(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL(
      'https://example.com/serve/sitelinks/?id=271228&url=https://maven.minecraftforge.net/',
    )

    expect(unwrapAdfocus(value)).toBeUndefined()
  })
})
