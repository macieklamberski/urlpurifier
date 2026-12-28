import { describe, expect, it } from 'bun:test'
import { unwrapHtmlPreview } from './htmlPreview.js'

describe('unwrapHtmlPreview', () => {
  it('should extract the target from the whole query', () => {
    const value = new URL(
      'https://htmlpreview.github.io/?https://github.com/example/project/blob/main/docs/manual.html',
    )
    const expected = 'https://github.com/example/project/blob/main/docs/manual.html'

    expect(unwrapHtmlPreview(value)).toBe(expected)
  })

  it('should extract the target from the url param', () => {
    const value = new URL(
      'https://html-preview.github.io/?url=https://github.com/example/project/blob/main/docs/manual.html',
    )
    const expected = 'https://github.com/example/project/blob/main/docs/manual.html'

    expect(unwrapHtmlPreview(value)).toBe(expected)
  })

  it('should keep the fragment of the target', () => {
    const value = new URL(
      'https://htmlpreview.github.io/?https://github.com/example/project/blob/main/docs/manual.html#usage',
    )
    const expected = 'https://github.com/example/project/blob/main/docs/manual.html#usage'

    expect(unwrapHtmlPreview(value)).toBe(expected)
  })

  it('should return undefined for the home page', () => {
    const value = new URL('https://htmlpreview.github.io/')

    expect(unwrapHtmlPreview(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://htmlpreview.github.io/htmlpreview.js?https://example.com/a.html')

    expect(unwrapHtmlPreview(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL('https://example.github.io/?https://github.com/example/project')

    expect(unwrapHtmlPreview(value)).toBeUndefined()
  })
})
