import { describe, expect, it } from 'bun:test'
import { unwrapInvisionImageProxy } from './invisionImageProxy.js'

describe('unwrapInvisionImageProxy', () => {
  it('should extract an unencoded source', () => {
    const value = new URL(
      'https://forum.toadstool.ru/applications/core/interface/imageproxy/imageproxy.php?img=http://savepic.org/6759186m.jpg&key=4e31270b2f491d6ba4a573db1e0a65db13c688e85d49efec54041009d9a6b3fc',
    )
    const expected = 'http://savepic.org/6759186m.jpg'

    expect(unwrapInvisionImageProxy(value)).toBe(expected)
  })

  it('should extract an encoded source', () => {
    const value = new URL(
      'https://forum.sonicscanf.org/applications/core/interface/imageproxy/imageproxy.php?img=http%3A%2F%2Fi52.fastpic.ru%2Fbig%2F2012%2F1215%2F56%2Fd2ef6187ef9ad7cb49afb9ed6f332656.jpg&key=b98c50379ad7f33949ef2ebc6',
    )
    const expected = 'http://i52.fastpic.ru/big/2012/1215/56/d2ef6187ef9ad7cb49afb9ed6f332656.jpg'

    expect(unwrapInvisionImageProxy(value)).toBe(expected)
  })

  it('should extract the source under a folder', () => {
    const value = new URL(
      'https://kiarioclub.ru/forums/applications/core/interface/imageproxy/imageproxy.php?img=http://www.service-asia.ru/images/bg/logotype.png&key=e8ea8d492207df02bbcc6af698afe22843d5926d116e33c22ba84d7a7b6a70fc',
    )
    const expected = 'http://www.service-asia.ru/images/bg/logotype.png'

    expect(unwrapInvisionImageProxy(value)).toBe(expected)
  })

  it('should extract a source encoded twice', () => {
    const value = new URL(
      'https://www.example.com/applications/core/interface/imageproxy/imageproxy.php?img=https%253A%252F%252Fcdn.example.org%252Fa.png&key=abc',
    )
    const expected = 'https://cdn.example.org/a.png'

    expect(unwrapInvisionImageProxy(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://www.example.com/applications/core/interface/imageproxy/imageproxy.php?img=https://cdn.example.org/a.png&key=abc#top',
    )
    const expected = 'https://cdn.example.org/a.png'

    expect(unwrapInvisionImageProxy(value)).toBe(expected)
  })

  it('should match the path in any case', () => {
    const value = new URL(
      'https://www.example.com/Applications/Core/Interface/ImageProxy/imageproxy.php?img=https://cdn.example.org/a.png',
    )
    const expected = 'https://cdn.example.org/a.png'

    expect(unwrapInvisionImageProxy(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL(
      'https://www.example.com/applications/core/interface/imageproxy/imageproxy.php?key=abc',
    )

    expect(unwrapInvisionImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for a non-http source', () => {
    const value = new URL(
      'https://www.example.com/applications/core/interface/imageproxy/imageproxy.php?img=javascript:alert(1)',
    )

    expect(unwrapInvisionImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://www.example.com/applications/core/interface/file/attachment.php?img=https://cdn.example.org/a.png',
    )

    expect(unwrapInvisionImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for a path that only ends in the proxy script name', () => {
    const value = new URL(
      'https://www.example.com/applications/core/interface/imageproxy/myimageproxy.php?img=https://cdn.example.org/a.png',
    )

    expect(unwrapInvisionImageProxy(value)).toBeUndefined()
  })
})
