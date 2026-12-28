import { describe, expect, it } from 'bun:test'
import { unwrapCloudimg } from './cloudimg.js'

describe('unwrapCloudimg', () => {
  it('should extract the source and drop the options in the query', () => {
    const value = new URL(
      'https://acnaayzuen.cloudimg.io/v7/https://www.example.com/wp-content/uploads/2026/03/photo.jpeg?force_format=webp&func=crop&gravity=center&w=576&h=576',
    )
    const expected = 'https://www.example.com/wp-content/uploads/2026/03/photo.jpeg'

    expect(unwrapCloudimg(value)).toBe(expected)
  })

  it('should extract the source without a version', () => {
    const value = new URL(
      'https://xao7teq50q.cloudimg.io/https://example.com/wp-content/uploads/2026/12/58836955-1.jpg?w=400',
    )
    const expected = 'https://example.com/wp-content/uploads/2026/12/58836955-1.jpg'

    expect(unwrapCloudimg(value)).toBe(expected)
  })

  it('should extract the source after options in the path', () => {
    const value = new URL(
      'http://ce0ijuan.cloudimg.io/s/crop/875x400/https://static.example.com/photo_272703036.JPG',
    )
    const expected = 'https://static.example.com/photo_272703036.JPG'

    expect(unwrapCloudimg(value)).toBe(expected)
  })

  it('should keep the query of the source after options in the path', () => {
    const value = new URL(
      'https://scaleflex.cloudimg.io/width/600/q35/https://scaleflex.airstore.io/demo/chair-360-36/chair_1.jpg?v1',
    )
    const expected = 'https://scaleflex.airstore.io/demo/chair-360-36/chair_1.jpg?v1'

    expect(unwrapCloudimg(value)).toBe(expected)
  })

  it('should keep a percent escape of an encoded source', () => {
    const value = new URL(
      'https://ce8f609cc.cloudimg.io/crop/1200x630/foil1.95/https%3A%2F%2Ffirebasestorage.googleapis.com%2Fv0%2Fb%2Fexample.appspot.com%2Fo%2Fimages%252Fphoto.jpg%3Falt%3Dmedia',
    )
    const expected =
      'https://firebasestorage.googleapis.com/v0/b/example.appspot.com/o/images%2Fphoto.jpg?alt=media'

    expect(unwrapCloudimg(value)).toBe(expected)
  })

  it('should return undefined for a copy with a watermark', () => {
    const value = new URL(
      'https://xao7teq50q.cloudimg.io/https://example.com/wp-content/uploads/2026/12/58836955-1.jpg?wat=1&wat_url=https%3A%2F%2Fexample.com%2Fwp-content%2Fuploads%2F2024%2F01%2Flayer.png',
    )

    expect(unwrapCloudimg(value)).toBeUndefined()
  })

  it('should return undefined for a copy with several watermarks', () => {
    const value = new URL(
      'https://xao7teq50q.cloudimg.io/v7/https://example.com/wp-content/uploads/2026/12/58836955-1.jpg?wat[1]=1&wat[2]=1&wat_url[1]=https%3A%2F%2Fexample.com%2Flayer.png',
    )

    expect(unwrapCloudimg(value)).toBeUndefined()
  })

  it('should return undefined for several watermarks with encoded brackets', () => {
    const value = new URL(
      'https://xao7teq50q.cloudimg.io/v7/https://example.com/wp-content/uploads/2026/12/58836955-1.jpg?wat%5B1%5D=1&wat%5B2%5D=1',
    )

    expect(unwrapCloudimg(value)).toBeUndefined()
  })

  it('should return undefined for a source behind an alias', () => {
    const value = new URL(
      'https://heise.cloudimg.io/v7/_www-heise-de_/imgs/18/2/7/1/4/1/0/8/turing-a1a98c1bf3c7a1aa.jpeg?w=610',
    )

    expect(unwrapCloudimg(value)).toBeUndefined()
  })
})
