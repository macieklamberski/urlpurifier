import { describe, expect, it } from 'bun:test'
import { unwrapNotionImage } from './notionImage.js'

describe('unwrapNotionImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://www.notion.so/image/https%3A%2F%2Fgithub.com%2Ffluidicon.png?table=block&id=28879a05-4b88-80a8-9806-ce3a18202b91&t=28879a05-4b88-80a8-9806-ce3a18202b91',
    )
    const expected = 'https://github.com/fluidicon.png'

    expect(unwrapNotionImage(value)).toBe(expected)
  })

  it('should extract the source on a published site', () => {
    const value = new URL(
      'https://example.notion.site/image/https%3A%2F%2Fgithub.com%2Ffluidicon.png?table=block&id=28879a05-4b88-80a8-9806-ce3a18202b91',
    )
    const expected = 'https://github.com/fluidicon.png'

    expect(unwrapNotionImage(value)).toBe(expected)
  })

  it('should extract the source on the app host', () => {
    const value = new URL(
      'https://app.notion.com/image/https%3A%2F%2Fgithub.com%2Ffluidicon.png?table=block&id=28879a05-4b88-80a8-9806-ce3a18202b91',
    )
    const expected = 'https://github.com/fluidicon.png'

    expect(unwrapNotionImage(value)).toBe(expected)
  })

  it('should keep the query of the source', () => {
    const value = new URL(
      'https://www.notion.so/image/https%3A%2F%2Fimages.unsplash.com%2Fphoto-1564419320603-628d868a193f%3Fq%3D50%26fm%3Djpg?table=block&id=15a53ece-2228-817e-879a-f26aef6c2323',
    )
    const expected = 'https://images.unsplash.com/photo-1564419320603-628d868a193f?q=50&fm=jpg'

    expect(unwrapNotionImage(value)).toBe(expected)
  })

  it('should extract an image of Notion itself', () => {
    const value = new URL(
      'https://www.notion.so/image/https%3A%2F%2Fwww.notion.so%2Fimages%2Fpage-cover%2Fgradients_10.jpg?table=block&id=2e0f7462-11a7-4dbf-9751-0f30af2fea88',
    )
    const expected = 'https://www.notion.so/images/page-cover/gradients_10.jpg'

    expect(unwrapNotionImage(value)).toBe(expected)
  })

  it('should drop the fragment of the link', () => {
    const value = new URL(
      'https://www.notion.so/image/https%3A%2F%2Fgithub.com%2Ffluidicon.png?table=block#main',
    )
    const expected = 'https://github.com/fluidicon.png'

    expect(unwrapNotionImage(value)).toBe(expected)
  })

  it('should return undefined for an upload', () => {
    const value = new URL(
      'https://www.notion.so/image/https%3A%2F%2Fprod-files-secure.s3.us-west-2.amazonaws.com%2F65487b96-78ea-4158-8a7d-a88b2538b3d9%2Fd47b7248-2d9e-44af-b0fd-af7495509c71%2FStar_Gazing_Blog.png?table=block&id=a89e7a2b-325c-4c7c-b959-f1f34c6568ed',
    )

    expect(unwrapNotionImage(value)).toBeUndefined()
  })

  it('should return undefined for an upload in the older bucket', () => {
    const value = new URL(
      'https://example.notion.site/image/https%3A%2F%2Fs3-us-west-2.amazonaws.com%2Fsecure.notion-static.com%2Fa30ac2cc-b276-4ed4-b9a9-80ed99666dec%2FUntitled.png?table=block&id=dff56aad-a108-44f8-9d74-61cc2e8acfea',
    )

    expect(unwrapNotionImage(value)).toBeUndefined()
  })

  it('should return undefined for an attachment', () => {
    const value = new URL(
      'https://www.notion.so/image/attachment%3A4b1b2f0c-6a5e-4b0e-9a53-0e5d3c1f7a11%3Aphoto.png?table=block&id=28879a05-4b88-80a8-9806-ce3a18202b91',
    )

    expect(unwrapNotionImage(value)).toBeUndefined()
  })

  it('should return undefined for a page named after an image', () => {
    const value = new URL(
      'https://example.notion.site/image-https%3A%2F%2Fgithub.com%2Ffluidicon.png',
    )

    expect(unwrapNotionImage(value)).toBeUndefined()
  })
})
