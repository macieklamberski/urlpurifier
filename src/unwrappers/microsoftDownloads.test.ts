import { describe, expect, it } from 'bun:test'
import { unwrapMicrosoftDownloads } from './microsoftDownloads.js'

describe('unwrapMicrosoftDownloads', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://www.microsoft.com/downloads/info.aspx?na=90&p=&SrcDisplayLang=en&SrcCategoryId=&SrcFamilyId=8bdaa836-0bba-4393-94db-6c3c4a0c98a1&u=http%3a%2f%2fdownload.microsoft.com%2fdownload%2fa%2fa%2f2%2faa24aa27-3e51-4d52-b223-6c3dc40efe42%2fVisualStudio2008TrainingKit.exe',
    )
    const expected =
      'http://download.microsoft.com/download/a/a/2/aa24aa27-3e51-4d52-b223-6c3dc40efe42/VisualStudio2008TrainingKit.exe'

    expect(unwrapMicrosoftDownloads(value)).toBe(expected)
  })

  it('should extract a target with a query of its own', () => {
    const value = new URL(
      'http://www.microsoft.com/downloads/info.aspx?u=http%3A%2F%2Fgo.microsoft.com%2Ffwlink%2F%3FLinkId%3D50707&na=44&p=0&SrcDisplayLang=en',
    )
    const expected = 'http://go.microsoft.com/fwlink/?LinkId=50707'

    expect(unwrapMicrosoftDownloads(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('http://www.microsoft.com/downloads/info.aspx?na=90&SrcDisplayLang=en')

    expect(unwrapMicrosoftDownloads(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'http://www.microsoft.com/downloads/details.aspx?u=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapMicrosoftDownloads(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'http://www.example.org/downloads/info.aspx?u=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapMicrosoftDownloads(value)).toBeUndefined()
  })
})
