import { describe, expect, it } from 'bun:test'
import { unwrapBaiduImage } from './baiduImage.js'

describe('unwrapBaiduImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://timgsa.baidu.com/timg?image&quality=80&size=b9999_10000&sec=1582128880659&di=f72c906e26cf8200d0116334077b435e&imgtype=0&src=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapBaiduImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://timgsa.baidu.com/timg?image&quality=80&size=b9999_10000&sec=1582128880659&di=f72c906e26cf8200d0116334077b435e&imgtype=0&src=https%3A%2F%2Fexample.com%2Fphoto.jpg#top',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapBaiduImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://timgsa.baidu.com/timg?image&quality=80&size=b9999_10000')

    expect(unwrapBaiduImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://timgsa.baidu.com/it/u=1,2?src=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapBaiduImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL(
      'https://example.org/timg?image&src=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapBaiduImage(value)).toBeUndefined()
  })
})
