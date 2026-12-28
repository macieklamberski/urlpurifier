import { describe, expect, it } from 'bun:test'
import { unwrapGoogleDocsViewer } from './googleDocsViewer.js'

describe('unwrapGoogleDocsViewer', () => {
  it('should extract the document from the viewer', () => {
    const value = new URL(
      'https://docs.google.com/viewer?url=http%3A%2F%2Fwww.example.com%2Fexport%2Fstudies%2Fpatent_pools_report.pdf',
    )
    const expected = 'http://www.example.com/export/studies/patent_pools_report.pdf'

    expect(unwrapGoogleDocsViewer(value)).toBe(expected)
  })

  it('should extract an unencoded document after another param', () => {
    const value = new URL(
      'https://docs.google.com/viewer?embedded=true&url=https://www.example.com/archivos/2018/07-julio/actividades-culturales.pdf',
    )
    const expected = 'https://www.example.com/archivos/2018/07-julio/actividades-culturales.pdf'

    expect(unwrapGoogleDocsViewer(value)).toBe(expected)
  })

  it('should extract the document from the gview path', () => {
    const value = new URL(
      'https://docs.google.com/gview?url=https%3A%2F%2Fattachments.example.com%2Fe01f14ce32506b02faa5a9fe7b6fab980.pdf&embedded=true',
    )
    const expected = 'https://attachments.example.com/e01f14ce32506b02faa5a9fe7b6fab980.pdf'

    expect(unwrapGoogleDocsViewer(value)).toBe(expected)
  })

  it('should extract the document from the viewerng path', () => {
    const value = new URL(
      'https://docs.google.com/viewerng/viewer?url=https://example.com/sites/default/files/2018-07/Guia%205JUL18.pdf',
    )
    const expected = 'https://example.com/sites/default/files/2018-07/Guia 5JUL18.pdf'

    expect(unwrapGoogleDocsViewer(value)).toBe(expected)
  })

  it('should extract the document on drive.google.com', () => {
    const value = new URL(
      'https://drive.google.com/viewerng/viewer?url=https%3A//www.example.com/getattachment/1559418a-ad20-4949-a9a1-cea40367633d/Dealertrack_v7.pdf%3Flang%3Den-US%26ext%3D.pdf&embedded=true&wmode=opaque',
    )
    const expected =
      'https://www.example.com/getattachment/1559418a-ad20-4949-a9a1-cea40367633d/Dealertrack_v7.pdf?lang=en-US&ext=.pdf'

    expect(unwrapGoogleDocsViewer(value)).toBe(expected)
  })

  it('should drop the page position of the viewer', () => {
    const value = new URL(
      'https://docs.google.com/viewer?url=https%3A%2F%2Fwww.example.com%2Freport.pdf#:0.page.5',
    )
    const expected = 'https://www.example.com/report.pdf'

    expect(unwrapGoogleDocsViewer(value)).toBe(expected)
  })

  it('should return undefined for a file the viewer opens by id', () => {
    const value = new URL(
      'https://docs.google.com/viewer?a=v&pid=sites&srcid=ZGVmYXVsdGRvbWFpbnxleGFtcGxlfGd4OjEyMzQ1Njc4',
    )

    expect(unwrapGoogleDocsViewer(value)).toBeUndefined()
  })

  it('should return undefined for the viewer thumbnail', () => {
    const value = new URL(
      'https://docs.google.com/viewerng/thumb?url=https%3A%2F%2Fwww.example.com%2Freport.pdf',
    )

    expect(unwrapGoogleDocsViewer(value)).toBeUndefined()
  })

  it('should return undefined for the viewer path on another Google host', () => {
    const value = new URL(
      'https://sites.google.com/viewer?url=https%3A%2F%2Fwww.example.com%2Freport.pdf',
    )

    expect(unwrapGoogleDocsViewer(value)).toBeUndefined()
  })
})
