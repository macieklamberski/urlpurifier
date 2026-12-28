import { describe, expect, it } from 'bun:test'
import { unwrapOfficeViewer } from './officeViewer.js'

describe('unwrapOfficeViewer', () => {
  it('should extract the document from the viewer', () => {
    const value = new URL(
      'https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fwww.example.com%2Fsystem%2Ffiles%2F2026-07%2Fnarizeni-sucho-2024.docx&wdOrigin=BROWSELINK',
    )
    const expected = 'https://www.example.com/system/files/2026-07/narizeni-sucho-2024.docx'

    expect(unwrapOfficeViewer(value)).toBe(expected)
  })

  it('should extract an unencoded document', () => {
    const value = new URL(
      'https://view.officeapps.live.com/op/view.aspx?src=https://cdn.example.com/is/content/TranscriptFY25Q3',
    )
    const expected = 'https://cdn.example.com/is/content/TranscriptFY25Q3'

    expect(unwrapOfficeViewer(value)).toBe(expected)
  })

  it('should keep the query of the document', () => {
    const value = new URL(
      'https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fwww.example.com%2Fdownload%2F19-31-6-mig-game-bird%2F%3Fwpdmdl%3D51056%26refresh%3D6851e4e089c2f1750197',
    )
    const expected =
      'https://www.example.com/download/19-31-6-mig-game-bird/?wpdmdl=51056&refresh=6851e4e089c2f1750197'

    expect(unwrapOfficeViewer(value)).toBe(expected)
  })

  it('should keep the escapes of a document name', () => {
    const value = new URL(
      'https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fwww.example.com%2F2025-04%2FSOP%252050%252010%25208.docx&wdOrigin=BROWSELINK',
    )
    const expected = 'https://www.example.com/2025-04/SOP%2050%2010%208.docx'

    expect(unwrapOfficeViewer(value)).toBe(expected)
  })

  it('should drop the fragment of the viewer', () => {
    const value = new URL(
      'https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fwww.example.com%2Freport.xlsx#page',
    )
    const expected = 'https://www.example.com/report.xlsx'

    expect(unwrapOfficeViewer(value)).toBe(expected)
  })

  it('should extract the document on another subdomain', () => {
    const value = new URL(
      'https://eu-view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fwww.example.com%2Freport.xlsx',
    )
    const expected = 'https://www.example.com/report.xlsx'

    expect(unwrapOfficeViewer(value)).toBe(expected)
  })

  it('should return undefined for the embedded viewer', () => {
    const value = new URL(
      'https://view.officeapps.live.com/op/embed.aspx?src=https://www.example.com/sites/default/files/2026-05/documents.docx',
    )

    expect(unwrapOfficeViewer(value)).toBeUndefined()
  })

  it('should return undefined when the src param is missing', () => {
    const value = new URL('https://view.officeapps.live.com/op/view.aspx?wdOrigin=BROWSELINK')

    expect(unwrapOfficeViewer(value)).toBeUndefined()
  })

  it('should return undefined for the viewer path on another host', () => {
    const value = new URL(
      'https://view.officeapps.example.com/op/view.aspx?src=https%3A%2F%2Fwww.example.org%2Freport.xlsx',
    )

    expect(unwrapOfficeViewer(value)).toBeUndefined()
  })
})
